# Synthetic fixture catalogue

All fixture values are authored specifically for this repository and reviewed
against the [synthetic-data policy](./synthetic-data-policy.md). They contain
no resident, employee, live service, production, or municipal operational
records. The shared request lifecycle types are imported from the approved
`@civicnest/utils` package root; every service owns its domain values and
validation language.

| Fixture set                         | Owner              | Supported source states                                                                          | Purpose and service-owned content                                                                                                                                                                                                                | Safe-data review                                                                                                                       | Consuming tests / demonstrations                                                                                                  | Compatibility impact                                                                                                                                                       |
| ----------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Missed-bin request fixtures         | Resident support   | Empty (`initial`), draft, invalid, loading (`submitting`), success, retryable failure, recovered | `services/resident-support/demo-fixtures.ts`; fictional report categories, collection contexts, form values, two validation errors, empty request history, safe confirmation and retry result. Optional detail is deliberately absent.           | Reviewed: reserved synthetic/demo references and non-deliverable location only; fixed values, no network, clock, or random generation. | `services/resident-support/demo-fixtures.test.ts`; resident-support service form remains the interactive demonstration.           | Field names, category values, error arrays, and confirmation copy are consumer-visible fixture shape; update the owner test and coordinate consumers before changing them. |
| Permit appointment request fixtures | Permits            | Empty (`initial`), draft, invalid, loading (`submitting`), success, retryable failure, recovered | `services/permits/demo-fixtures.ts`; fictional permit category and preferred date, unavailable/empty appointment windows, two validation errors and demo-only confirmation. Optional note is absent. No missed-bin fields.                       | Reviewed: fixed synthetic identifiers and response states; no contact data, network, clock, or random generation.                      | `services/permits/demo-fixtures.test.ts`; permits module contract tests exercise its existing appointment journey.                | Permit category, value, validation and confirmation fields are owned by Permits; shared lifecycle status meanings remain governed by `docs/request-state-contract.md`.     |
| Facility access request fixtures    | Community services | Empty (`initial`), draft, invalid, loading (`submitting`), success, retryable failure, recovered | `services/community-services/demo-fixtures.ts`; fictional facility choice, requested date, long visit purpose, three validation errors, empty facility history and demo-only confirmation. Optional access note is absent. No missed-bin fields. | Reviewed: fixed synthetic identifiers and response states; no real facility/address, network, clock, or random generation.             | `services/community-services/demo-fixtures.test.ts`; community-services form test exercises its existing facility-access journey. | Facility field names and choices are Community Services-owned. Contract shape changes require its fixture test and affected owner tests to be updated.                     |

`loading` is a fixture-catalogue label for the shared `submitting` state; it
does not simulate a timer or external request. Each request-state fixture uses
fixed identifiers and values. The `recovered` state identifies a successful
retry; user correction recovery remains covered by the shared state-contract
tests. Changes to a shared `RequestState` union or transition semantics affect
all three owners; service-domain fixture changes should remain isolated to the
owning module.

Run all catalogue checks with:

```powershell
pnpm exec vitest run services/resident-support/demo-fixtures.test.ts services/permits/demo-fixtures.test.ts services/community-services/demo-fixtures.test.ts
pnpm check
```
