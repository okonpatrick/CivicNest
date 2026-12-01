# Synthetic fixture catalogue

All fixture values are authored specifically for this repository and reviewed
against the [synthetic-data policy](./synthetic-data-policy.md). They contain
no resident, employee, live service, production, or municipal operational
records. The shared request lifecycle types are imported from the approved
`@civicnest/utils` package root; every service owns its domain values and
validation language.

| Fixture set                         | Owner              | Supported source states                                                                          | Purpose and service-owned content                                                                                                                                                                                                                                                             | Safe-data review                                                                                                                       | Consuming tests / demonstrations                                                                                                             | Compatibility impact                                                                                                                                                                  |
| ----------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Missed-bin request fixtures         | Resident support   | Empty (`initial`), draft, invalid, loading (`submitting`), success, retryable failure, recovered | `services/resident-support/demo-fixtures.ts`; fictional report categories, collection contexts, form values, two validation errors, empty request history, safe confirmation and retry result. Empty/loading display copy is fixture-owned. Optional detail is deliberately absent.           | Reviewed: reserved synthetic/demo references and non-deliverable location only; fixed values, no network, clock, or random generation. | `services/resident-support/demo-fixtures.test.ts` and `fixture-render.test.tsx`; resident-support form is the interactive demonstration.     | Field names, category values, error arrays, display copy, and confirmation copy are consumer-visible fixture shape; update owner tests and coordinate consumers before changing them. |
| Permit appointment request fixtures | Permits            | Empty (`initial`), draft, invalid, loading (`submitting`), success, retryable failure, recovered | `services/permits/demo-fixtures.ts`; fictional permit category and preferred date, unavailable/empty appointment windows, two validation errors and demo-only confirmation. Empty/loading display copy is fixture-owned. Optional note is absent. No missed-bin fields.                       | Reviewed: fixed synthetic identifiers and response states; no contact data, network, clock, or random generation.                      | `services/permits/demo-fixtures.test.ts` and `fixture-render.test.tsx`; permits module tests also cover the appointment journey.             | Permit category, value, validation, display and confirmation fields are owned by Permits; shared lifecycle status meanings remain governed by `docs/request-state-contract.md`.       |
| Facility access request fixtures    | Community services | Empty (`initial`), draft, invalid, loading (`submitting`), success, retryable failure, recovered | `services/community-services/demo-fixtures.ts`; fictional facility choice, requested date, long visit purpose, three validation errors, empty facility history and demo-only confirmation. Empty/loading display copy is fixture-owned. Optional access note is absent. No missed-bin fields. | Reviewed: fixed synthetic identifiers and response states; no real facility/address, network, clock, or random generation.             | `services/community-services/demo-fixtures.test.ts` and `fixture-render.test.tsx`; community-services form test also covers facility access. | Facility field names, choices, and display copy are Community Services-owned. Contract shape changes require owner fixture/render tests and affected consumer tests to be updated.    |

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
