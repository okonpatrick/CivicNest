# Neighbourhood Market Hub: marketplace domain map

## Purpose and deployment shape

This is the proposed domain map for Neighbourhood Market Hub (NMH), to agree
before marketplace features are built. NMH is a **modular monolith**: one
deployable application, one local development workflow, and six internally
bounded modules. Each module owns its rules and data, exposes a small service
interface, and does not reach into another module's storage or implementation.
The host composes the modules; it does not own marketplace rules.

## Actors and capabilities

| Actor         | Capabilities                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Customer      | Browse published listings, submit and view their own orders, and receive order updates.                                                                |
| Seller        | Apply to open a shop, manage authorized shop details and listings, adjust stock, and fulfil orders for that shop.                                      |
| Administrator | Review seller/shop applications, activate or suspend shops, and administer marketplace access. Administrative actions are authenticated and auditable. |

An authenticated account is not automatically authorized for every shop or
order. Seller access is scoped to the seller's shop membership; customers can
only access their own orders. Administrative privileges are explicit.

## Module ownership

| Module            | Owns                                                                                                                                                                                             | Explicitly does not own                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| **Identity**      | Account identity, authentication, global administrator role, and notification-channel preferences. Supplies an authenticated actor context and narrow authorization/recipient lookup interfaces. | Shop membership, listing or stock state, order lifecycle, or message delivery/retry.                                             |
| **Shops**         | Shop applications, seller-to-shop membership, shop profile, shop review/activation/suspension, and the rule that only an authorized member or administrator may manage a shop.                   | Account authentication, listing publication rules, stock quantities, or order status.                                            |
| **Catalogue**     | Listing content, price, publication/moderation state, and the rule that a listing must be complete and belong to an active shop before publication.                                              | Shop activation, stock availability, order totals after purchase, or fulfilment.                                                 |
| **Inventory**     | Available and reserved quantities per listing, stock adjustments, and atomic reservation/release/commit rules.                                                                                   | Listing content/publication, prices, customer identity, or order lifecycle.                                                      |
| **Orders**        | Order submission identity/idempotency, immutable purchase snapshots, order state, and seller fulfilment transitions. It coordinates quote validation and stock reservation.                      | Source listing/price data, stock quantities, shop membership records, or delivery of messages.                                   |
| **Notifications** | Turning committed business events into opted-in customer/seller messages, delivery attempts, and retry/dead-letter handling.                                                                     | Whether an order or shop action is valid, order state, contact preference ownership, or the success of the business transaction. |

Each business rule has one owner: Shops decides shop membership and status;
Catalogue decides listing publication; Inventory decides stock availability
and reservation; Orders decides order state and duplicate submission;
Identity decides authentication/global roles and channel preferences; and
Notifications decides delivery and retry behavior.

## Permitted dependencies and interactions

Solid arrows are synchronous calls through a module's public service
interface. Dashed arrows are domain events delivered by the host's internal
event dispatcher/outbox; publishers do not import or call Notifications.
Modules must not query another module's tables or import its implementation.
There are no reverse dependencies or peer-to-peer access to private data.

```mermaid
flowchart LR
    Host["Application host<br/>composition, transaction boundary, event dispatch"]
    Identity["Identity"]
    Shops["Shops"]
    Catalogue["Catalogue"]
    Inventory["Inventory"]
    Orders["Orders"]
    Notifications["Notifications"]

    Host --> Identity
    Host --> Shops
    Host --> Catalogue
    Host --> Inventory
    Host --> Orders
    Host --> Notifications

    Shops -->|"actor and administrator authorization"| Identity
    Catalogue -->|"assert shop is active"| Shops
    Inventory -->|"assert listing is eligible for stock"| Catalogue
    Orders -->|"authenticate customer"| Identity
    Orders -->|"read listing/price for purchase snapshot"| Catalogue
    Orders -->|"reserve, release, or commit stock"| Inventory
    Orders -->|"authorize seller fulfilment"| Shops
    Notifications -->|"resolve opted-in recipient channels"| Identity

    Shops -. "ShopActivated / ShopSuspended" .-> Host
    Orders -. "OrderPlaced / FulfilmentUpdated" .-> Host
    Host -. "deliver events" .-> Notifications
```

The host calls only public interfaces and routes events; it must not implement
business policy. Event payloads use identifiers and the minimum state needed
for handling. Identity remains the source of contact preferences, and
Notifications must not log contact details or message contents. Delivery
infrastructure is an adapter behind Notifications, not another marketplace
module.

## Primary workflows

1. **Seller onboarding:** an authenticated seller applies through Shops.
   Shops records the application and membership; an administrator reviews
   and activates or rejects it. Shops uses Identity to verify the actor and
   administrator permission, then publishes an activation event when
   approved.
2. **Listing publication:** a shop member creates or edits a draft in
   Catalogue. On publication, Catalogue checks the shop's active status
   through the Shops interface and applies its own completeness/moderation
   rules. Only published listings are offered to customers.
3. **Stock adjustment:** an authorized shop member requests an adjustment
   through Inventory. Inventory checks listing eligibility through
   Catalogue, validates the quantity change, and records the resulting
   available/reserved quantities.
4. **Customer order submission:** Orders authenticates the customer through
   Identity, obtains current listing and price data through Catalogue,
   calculates and snapshots the accepted purchase, and asks Inventory to
   reserve all requested quantities atomically. Orders records the order and
   publishes `OrderPlaced` only after successful reservation and commit.
5. **Fulfilment updates:** Orders checks seller authority through Shops before
   accepting a fulfilment transition. Orders alone enforces legal order-state
   transitions and emits `FulfilmentUpdated` after commit.
6. **Order notification:** Notifications consumes committed order events,
   resolves recipients and their channel preferences through Identity, and
   attempts delivery. Delivery outcomes never rewrite the order state.

## Example outcomes and simple checks

### Normal flow

An active seller publishes a listing, adjusts its stock, and a customer
submits an order. Orders snapshots the displayed price and listing details,
Inventory atomically reserves the requested quantity, and Orders commits the
order and emits `OrderPlaced`. Notifications sends the opted-in update.

**Check:** trace one synthetic order through the public interfaces: the order
contains the accepted snapshot, available stock decreases by the reserved
quantity, and exactly one `OrderPlaced` event is handled.

### Failure and misuse cases

1. **Unavailable stock:** Inventory cannot reserve the requested quantity.
   Orders does not create a placed order or emit `OrderPlaced`; no partial
   reservation remains. The customer receives an availability error and may
   review the listing and submit a new request.

   **Check:** request more units than are available and verify the order is
   not placed, stock is unchanged, and no placement event is emitted.

2. **Unauthorized seller access:** a seller who is not a member of the shop
   attempts to edit its listing, adjust its stock, or fulfil its order.
   Shops denies the scoped authorization; the owning module makes no state
   change. Identity alone does not grant shop access.

   **Check:** use a different synthetic seller identity and verify each
   attempted operation is denied without changing the shop, listing, stock,
   or order.

3. **Duplicate order submission:** a customer retries the same submission
   after a timeout using the same idempotency key. Orders returns the
   original result and does not reserve stock or publish a second placement
   event. A genuinely new purchase uses a new key.

   **Check:** submit the same key and payload twice; verify there is one
   order, one reservation, and one `OrderPlaced` event.

4. **Notification failure:** the message provider is unavailable after an
   order commits. Notifications records the failed attempt and retries or
   dead-letters it according to its delivery policy; the order stays placed
   and is not submitted or reserved again.

   **Check:** make the synthetic delivery adapter fail and verify the order
   remains placed, the failed delivery is observable for retry, and stock
   is not reserved a second time.

## Review checklist

- One application/build and local run path; module interfaces and data are
  separated internally.
- Each business rule is assigned to one owning module in the ownership table.
- All module-to-module calls appear in the dependency map and cross only
  public interfaces; events are emitted after the owning transaction commits.
- Checks above can be exercised with synthetic identities, listings, orders,
  and a deterministic delivery adapter; no production or personal data is
  needed.
