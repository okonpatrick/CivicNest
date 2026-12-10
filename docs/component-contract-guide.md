# Shared component contract guide

This guide defines the documentation and compatibility baseline for
service-facing React components in `packages/ui/`.

## Public entry point and TypeScript

Consumers import named values and types from the package root only:

```tsx
import {
  ActionButton,
  ActionLink,
  AlertMessage,
  ContentRegion,
  EmptyState,
  FailureFeedback,
  Heading,
  LoadingIndicator,
  MainContent,
  PageLayout,
  ServiceCard,
  SiteNavigation,
  SkipNavigation,
  StatusMessage,
  type ServiceCardProps,
} from "@civicnest/ui";
```

`packages/ui/index.tsx` is the current source entry point. TypeScript and Vite
map `@civicnest/ui` to that file; do not import `packages/ui/index.tsx`,
implementation files, or CSS by a deep path. Public components and their prop
types must be deliberately exported from the root and documented in
[public contracts](./public-contracts.md). Internal helpers, selectors, and
implementation files are not consumer APIs.

Use the repository's strict TypeScript configuration. Export named components
and named prop interfaces; use React's public types such as `ReactNode`, and
use `import type` for type-only dependencies. Keep props specific to a
component's stable, generic purpose. Do not use `any`, expose implementation
details as props, or add service-domain concepts to a shared type. Consumers
must be able to type-check from a clean checkout with `pnpm contracts`.

## CSS and visual ownership

The shared component owns its generic structural and interaction contract:
semantic markup, token roles, and the behavior of any controls it provides.
Use values from `@civicnest/design-tokens`; do not copy token values or import
token internals. Component implementation class names and token custom
properties are private unless explicitly documented as public.

The current application is one Vite build. `src/styles.css` is loaded by the
host and currently contains host layout rules plus the shared component
styles. The host loads this stylesheet once; consumers must not import it or
rely on its private selectors. If the component package
is split into a separately shipped artifact, move its required CSS behind the
documented package-root import and verify that the application includes it
once before claiming independent package delivery.

Service modules own their page composition and service-specific presentation.
They must not override shared component internals or copy shared token values.
Changing a documented token role, contrast/focus behavior, responsive
guarantee, or component default is a public behavior change and requires
compatibility review even when the TypeScript API is unchanged.

## Required component documentation

Every public component gets a section in its package documentation (or a
component guide linked from the package contract table). Record all of the
following; use “not applicable” with a reason rather than omitting a heading.

| Required section                | Record                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Purpose and ownership           | Generic responsibility, intended consumers, and behavior deliberately left to services.                                                    |
| Public API                      | Every prop and exported type, including type, required/optional status, default, constraints, and compatibility commitment.                |
| Semantic HTML                   | Elements and roles rendered, heading level, and semantic relationships.                                                                    |
| Accessible name and description | How each is provided or associated, and which meaningful content the consumer must supply.                                                 |
| Keyboard behavior               | Whether the component itself is focusable, supported keys, activation behavior, and responsibility for consumer-provided children.         |
| Focus behavior                  | Focus order, visible focus indication, focus movement/retention, and any surfaces or states that change the focus treatment.               |
| Responsive behavior             | Supported content wrapping/layout behavior and breakpoints or constraints the consumer can rely on.                                        |
| Error and status handling       | Which states are owned by the component, their accessible announcements, and which errors/validation remain the consumer's responsibility. |
| Known limitations               | Unsupported use cases, caller obligations, and behaviors the component does not provide.                                                   |
| Verification                    | Tests and one practical command a consumer can run to check the contract.                                                                  |

### Current public component: `ServiceCard`

- **Purpose and ownership:** A non-interactive service-content article. It does
  not own service data, routes, forms, loading, status, or validation.
- **Public API:** `ServiceCardProps` has required `title: string` and
  `description: string`, optional `children?: ReactNode`, and optional
  `headingLevel?: HeadingLevel` (defaults to `2`), and optional
  `spanFullWidth?: boolean` (defaults to `false`). It does not forward
  arbitrary article attributes or expose styling props.
- **Semantic HTML:** Renders an `<article>` containing the native heading
  selected by `headingLevel`, a paragraph, and then the supplied children.
  Generated IDs associate the article with its heading and description.
- **Accessible name and description:** The title supplies the article's
  accessible name through `aria-labelledby`; the description supplies its
  accessible description through `aria-describedby`. Consumers provide
  concise, meaningful text, choose a heading level subordinate to the
  containing section, and ensure child headings descend from the card heading.
- **Keyboard behavior:** The article is not itself focusable and handles no
  keys. Child controls retain their native keyboard behavior; consumers must
  provide operable controls with appropriate names and semantics.
- **Focus behavior:** Focusable descendants receive the shared
  `:focus-visible` outline using
  `civicNestFocusRingTokens.colorOnLightSurface`. Programmatically focused
  descendants with `tabindex="-1"` receive the same outline. Both treatments
  use the forced-colors `CanvasText` outline. Service consumers inherit this
  shared behavior and must not override, suppress, or clip the indicator.
- **Responsive behavior:** The card permits long text to wrap and uses the
  compact inset below 40rem and the wide inset at or above 40rem. When
  `spanFullWidth` is true and the host places the card in a grid, it spans all
  available grid columns; outside a grid, the prop has no layout effect. The
  host owns page grid columns and outer layout.
- **Error and status handling:** The card does not announce or interpret
  errors, validation, loading, or success. Consumers render those states with
  suitable text and semantics such as `role="alert"` or `role="status"`.
- **Known limitations:** It is not a navigation item, interactive control, or
  complete service page. The consumer must select a heading level that fits
  the surrounding page hierarchy; the component cannot infer its parent
  section.
- **Verification:** `pnpm contracts` checks the documented export and
  compiles representative consumers; `pnpm test` covers rendered semantics
  and focus behavior.

### Current public component: `ResponsiveFormGrid`

- **Purpose and ownership:** A shared layout-only two-column form grid. It owns
  its responsive transition; consumers retain field order, labels, validation,
  and service-specific content.
- **Public API:** `ResponsiveFormGridProps` requires `children: ReactNode`.
  The component does not forward arbitrary attributes or expose styling props.
- **Semantic HTML:** Renders a plain `<div>` without adding a landmark or role.
  Children remain in semantic and keyboard source order.
- **Keyboard behavior:** The wrapper is not focusable and does not change child
  keyboard behavior.
- **Focus behavior:** Focus remains owned by child controls and the containing
  `ServiceCard` contract.
- **Responsive behavior:** One column below
  `responsive.breakpoint.wide`; two equal, shrinkable columns at and above that
  shared step. Direct children may span the full grid using consumer-owned
  layout rules. The query is implemented in shared host styles, not duplicated
  in service stylesheets.
- **Error and status handling:** No validation, state, or announcement
  behavior is provided.
- **Known limitations:** It is intended for form field groups and does not
  decide which fields share a row or span columns.
- **Verification:** `pnpm contracts` verifies the package-root export and
  `pnpm test` covers the wrapper and shared breakpoint contract.

### Form and validation primitives

The proposed form-control and validation contract is recorded in the
[form contract guide](./form-contract-guide.md). It is a design document,
not an implemented or exported API. Do not import proposed names until their
package-root exports, compatibility tests, and public-contract entries exist.

### Action and feedback components

The shared root exports these generic components and their prop types from
`@civicnest/ui`. Use an `ActionButton` for an operation in the current page
(submit, retry, reveal, or update local state). Use an `ActionLink` when
activation navigates to another location; it renders a native anchor and
requires an `href`. Do not simulate links with buttons or buttons with
clickable generic elements. Neither component invents service wording,
routes, requests, validation, or recovery policy.

| Component          | Contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ActionButton`     | Native `<button>`; `type` defaults to `"button"` to avoid accidental form submission. It accepts native button props, visible `children`, and optional `busy`. `busy` sets `aria-busy` and native `disabled`, preventing repeat keyboard/pointer activation while the consumer-owned operation is pending. `disabled` also disables the control. Keep its accessible name meaningful and stable while busy; icon-only content requires a consumer-supplied accessible name such as `aria-label`. |
| `ActionLink`       | Native `<a href>` for navigation. Visible children provide its accessible name; icon-only content requires `aria-label`. It has native Enter activation and cannot be disabled like a button; do not use `aria-disabled` as a substitute for deciding whether a destination should exist.                                                                                                                                                                                                        |
| `StatusMessage`    | `role="status"` with atomic, polite announcement for meaningful success or progress outcomes. `tone` optionally selects neutral/success styling; color never replaces the message text. Do not mount it for every visual change or static explanatory copy.                                                                                                                                                                                                                                      |
| `AlertMessage`     | Atomic `role="alert"` for important errors that need prompt announcement. It is not a live log; reserve it for a meaningful failure. Optional `id` can associate a form field's `aria-describedby` with the visible error.                                                                                                                                                                                                                                                                       |
| `LoadingIndicator` | Atomic polite status with `aria-busy="true"` by default, required visible text while active, and a decorative spinner. Optional `active={false}` keeps an empty, visually hidden live region mounted; set `ariaBusy={false}` when that region must announce updates. Mark a separate updating region busy when needed.                                                                                                                                                                           |
| `EmptyState`       | A named native `<section>` with a consumer-owned heading, description, optional `headingLevel` (default 3), and optional children. It does not create a live region; use a status only when an empty result arrives as a meaningful asynchronous outcome.                                                                                                                                                                                                                                        |
| `FailureFeedback`  | Renders an `AlertMessage` followed by a separately focusable `ActionButton`. `message`, `recoveryLabel`, and `onRecover` are required; optional `recoveryBusy`/`recoveryDisabled` map to native button behavior. Recovery logic and whether retry is safe remain with the consumer.                                                                                                                                                                                                              |

Buttons, links, and recovery controls retain a token-based `:focus-visible`
outline, support native keyboard activation (Enter/Space for buttons, Enter
for links), and wrap long labels. A busy button retains its accessible name
while disabled. The owner sets `busy` for the duration of its operation and
owns completion, failure, and recovery state; the shared component does not
perform requests or store user data.

`role="status"` communicates polite outcomes, while `role="alert"` announces
urgent errors assertively. Assistive-technology timing varies, so keep the
meaningful message visible and do not rely on an announcement as the only
feedback. Loading text remains present regardless of motion preferences; the
spinner is decorative and its animation stops for reduced-motion preferences.
The empty-state component is deliberately not live by default to avoid
announcing static content or every render.

The shared components do not move focus when their content is replaced. If a
service removes a focused recovery action after an outcome, it must move focus
to a stable, meaningful result container or control; Community Services
returns focus to its named results region after each sample-state transition.

The service examples use fictional data only: Permits shows loading then
success; Community Services demonstrates failure/recovery, successful results,
and an empty result with a path back to sample content. Services own these
fixtures and state transitions; shared components only present the supplied
state and invoke callbacks.

The API is intentionally presentational. This requires each service to choose
its own wording, request lifecycle, and recovery action, but it avoids a
workflow component that would embed municipal assumptions, request behavior,
or an over-general state machine before multiple consumers demonstrate that
need. Run `pnpm test` to verify the keyboard controls, disabled/busy behavior,
feedback roles, and recovery action; run `pnpm contracts` to check the public
exports and representative consumers.

### Structural and navigation components

These composable primitives share no service routes, team names, wording, or
request data. They are named exports from `@civicnest/ui`; their types are
exported from the same root.

| Component        | Contract                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageLayout`     | A non-landmark `<div>` that owns the shared content width, page gutters, and focus-token CSS properties. It does not impose a page grid or render headings/navigation.                                                                                                                                                                               |
| `MainContent`    | A native `<main id={id} tabIndex={-1}>`. `id` is required and must match the consumer's `SkipNavigation.targetId`; `tabIndex=-1` makes the target programmatically focusable without adding it to normal sequential Tab order. Use one main landmark per document.                                                                                   |
| `SkipNavigation` | A native anchor whose `href` targets `#targetId`; it receives focus first and is visually revealed on `:focus-visible`. Its required children provide its accessible link name. Clicking focuses the matching main target; native same-document link navigation is retained. The consumer must render the matching `MainContent`.                    |
| `SiteNavigation` | A native `<nav aria-label={label}>` containing a list of native links. `label` is required to name this navigation landmark. Each item requires a consumer-owned `href` and human-readable `label`; `current?: boolean` marks the active page with `aria-current="page"` and otherwise omits that ARIA state. The component does not resolve routes. |
| `Heading`        | Renders exactly the requested native `h1`–`h6` from `level`; required children are the visible heading text/content. Optional `id` supports a consumer's `aria-labelledby` association. It does not choose hierarchy or create service wording.                                                                                                      |
| `ContentRegion`  | A native `<section>` with optional `id` and `labelledBy`. When `labelledBy` references an existing visible heading ID, the named section is exposed as a region landmark; without it, the section is not given an artificial landmark name.                                                                                                          |

Use native elements for their semantics. `aria-label` is used on navigation
because it names the native `nav` landmark and distinguishes separate
navigation sets; `aria-current="page"` communicates caller-supplied route
state on a link; `aria-labelledby` names a content section from its visible
heading. Main content needs no added ARIA role because `<main>` already
provides its landmark. The skip link uses native anchor navigation rather
than a custom key handler.

The host must ensure IDs are unique, `labelledBy` points to a rendered
heading, and multiple navigation landmarks have distinct, meaningful labels.
Only one current page item should be supplied per navigation set. Route
matching and location changes belong to the service/router; the boolean
`current` prop avoids coupling this package to any routing library. A service
must preserve document reading order and not skip heading levels (for example,
an `h2` directly to an `h4`). The shared component cannot infer these facts
from arbitrary composition.

`ServiceCard` defaults its title to level 2 for compatibility. Consumers
nested beneath a level-2 section can set `headingLevel={3}`; headings in the
card's children should start at level 4, with any further nested headings
following the document order. The service examples accept level 2 or 3 for
their card title and keep their internal section heading one level below it.

Page gutters and navigation links reflow through 40rem: navigation lists use
flex wrapping, and long labels can break at any character rather than widen
the viewport. The wide content width is token-constrained. Navigation and
skip links retain a visible token-based `:focus-visible` outline; the main
target keeps a visible outline after skip-link activation. These primitives
do not provide collapsible menus, responsive breakpoints controlled by
services, route transitions, or a full page shell. Verify narrow layouts with
a 320px viewport, long synthetic navigation labels, and keyboard focus.

#### Browser verification receipt

Verified revision `d2964c433189ce59871d7497b99a6fef2f144bfd` on
2026-11-29 using Chromium through the browser's Playwright controls.
`pnpm check` passed on this revision: lint, dependency boundaries, public
contracts and consumer type-check, all 27 tests in 10 files, formatting,
TypeScript, and the Vite production build.

The composed app was inspected at 320px, 768px, and 1280px viewport widths.
Resident Support, Permits, and Community Services were visible at every
width. The service cards reflowed from one column at 320px, to two columns at
768px, to three columns at 1280px. The document had no horizontal overflow at
any width. A long synthetic navigation label was also checked at all three
widths: it wrapped within the navigation, remained inside the page, and did
not cause horizontal scrolling.

With the keyboard, Tab focused the skip link first and showed a 3px outline.
Enter moved focus to `main#main-content`, updated the URL fragment, and kept
the main target's 3px outline visible. The navigation links and the
Resident Support input/action, Permits action, and Community Services retry
control were reachable by keyboard and showed visible focus outlines. No
clipped controls or layout issues were observed.

The app's `src/styles.css` owns the current structural component CSS in this
single Vite workspace. It styles the public structural classes, but those
class names remain implementation details; consumer modules use the component
props rather than depending on selectors. Navigation links use the shared
focus tokens inherited from their containing shared component; no local token
values are copied. The current cross-service integration evidence is recorded
in [core component contract validation](./core-component-contract-validation.md).

## Service-owned fixtures and clean-checkout verification

The shared component package exports generic components, not service data.
Synthetic fixtures stay private to the service that owns their domain. The
representative
[`consumer-fixtures/permits/index.tsx`](../consumer-fixtures/permits/index.tsx)
imports `PermitsModule` from the `@civicnest/permits` public entry point and
does not import the service's private fixtures.

From a clean checkout, run:

```powershell
pnpm install --frozen-lockfile
pnpm contracts
```

The contract check verifies documented exports of the shared packages and the
service-owned `@civicnest/permits` root, then TypeScript compiles the
representative consumer importing the public Permits entry. Private fixture
data is exercised by service-owned tests and is not part of the public
contract. It is not exported by either the service entry point or
`@civicnest/ui`.

**Clean-checkout verification receipt (2026-11-29):** Verified from a detached
Git worktree at revision
`80ae45ee2629a71a3d8ac5ff33e154d2dea10248` on Windows PowerShell with Node.js
`v22.19.0` and pnpm `10.17.1`. Before installation, the worktree had no
`node_modules/`, `dist/`, or `.env.local`.
This is a historical receipt for that revision; the current Permits public
surface is the `PermitsModule` entry, and fixtures remain private.

| Command                          | Result                                                                                                                                     | Scope                                                                                                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` | Passed; installed all 260 lockfile packages without changing the lockfile. pnpm reported its normal ignored `esbuild` build-script notice. | Fresh detached worktree; no existing dependencies or build output.                                                                                                        |
| `pnpm contracts`                 | Passed; documented shared and service exports and 5 focused token contract tests passed.                                                   | Checks documented `@civicnest/ui` and `@civicnest/permits` exports, then strictly compiles `consumer-fixtures/permits/index.tsx` against the public Permits module entry. |
| `git status --short`             | Clean.                                                                                                                                     | No tracked or untracked changes after installation and verification.                                                                                                      |
