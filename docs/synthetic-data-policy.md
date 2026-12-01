# CivicNest synthetic-data policy

## Purpose and definition

Synthetic data is deliberately invented data that models useful structures
and edge cases without representing a real resident, employee, location,
account, request, credential, or municipal operational record. It exists to
make CivicNest's public examples, tests, and portfolio demonstrations
reproducible without exposing people or municipal operations.

**Only reviewed synthetic data may be committed or shown in a portfolio
demonstration.** The following are prohibited from the repository, its
fixtures, screenshots, recordings, issue attachments, and portfolio:

- production exports, real service records, or copied screenshots containing
  personal information;
- real names, contact details, postal addresses, account identifiers, or
  request/confirmation numbers;
- secrets, credentials, tokens, private keys, or local environment files;
- live endpoints or URLs that reach a real service;
- unreviewed external datasets, even if they appear public or anonymized;
- real municipal operational details that are not approved for public release.

Do not treat anonymization, redaction, or a public source as permission to
commit data. Replace the entire example with invented values.

## Ownership and contract boundary

- **Shared packages** own generic TypeScript shapes, component APIs, and
  reusable state contracts. They must not own service-specific request
  examples or real-world policy assertions.
- **The service module** owns its fictional request fixtures, service wording,
  validation scenarios, fixed response outcomes, and recovery examples.
  Keep the data beside that module (for example
  `services/community-services/demo-fixtures.ts`) and give it an explicit
  TypeScript type.
- **Test-only fixtures** belong under `src/test/fixtures/` near their tests.
  The current representative example is
  `src/test/fixtures/community-services.ts`: fixed request IDs and query text
  map to explicit loading, empty, success, invalid-input, and failure
  outcomes. It is test input, not a production source or a source of civic
  facts.
- **Local output** belongs in ignored build/test directories or ignored
  environment files, never mixed into fixture source. `.gitignore` excludes
  `build/`, `dist/`, coverage/test reports, caches, and `.env*`, with the
  narrow `.env.example` exception. Generated bundles, screenshots, recordings,
  logs, and locally captured test data are disposable and must not be added
  as fixture updates.

Service fixtures use explicit, fixed values and state selection. Do not derive
them from `Date.now()`, random generators, machine/environment configuration,
network responses, production services, or mutable shared state. Keep
response-mode choices explicit and use fixed promise outcomes in tests;
deferred promises may be used in tests to inspect the pending UI state.
Synthetic simulations must not call `fetch` or submit a real request.

## Safe naming and fictional identifiers

Prefer plausible service scenarios with unmistakable fictional markers.
Every identifier must identify itself as demo data and must not resemble a
valid municipal record:

| Data kind                              | Safe example                                                             | Avoid                                                           |
| -------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Scenario/request ID                    | `SYNTHETIC-DEMO-REQUEST-0001`                                            | A real ticket, account, parcel, or case number                  |
| Confirmation/reference                 | `DEMO-ONLY-NOT-A-BOOKING-0001`                                           | A plausible reservation/permit confirmation                     |
| Locality                               | `CivicNest Fictional Borough — Lantern District (invented; not a place)` | A real city, neighborhood, street, or postal address            |
| Contact email, if a workflow needs one | `demo-resident@example.invalid`                                          | A real person's address or a deliverable-looking personal email |
| Contact phone, if a workflow needs one | `+1-202-555-0142` (reserved fictional 555-0100–0199 range)               | A real or unverified telephone number                           |
| Person label, if structurally needed   | `Resident A (fictional test role)`                                       | A copied or plausible real person's full name                   |

Use the reserved `.invalid` domain for email examples. For North American
phone examples, use only the fictional-use 555-0100 through 555-0199 range;
otherwise omit contact details. For locations, prefer invented district
labels over street addresses. If a form test requires an address-shaped
string, label it “fictional, non-deliverable example” and use an obviously
non-postal placeholder such as `UNIT 0 / IMAGINARY BLOCK`—never a plausible
street plus house number. Confirm references must retain the `DEMO-ONLY` or
`SYNTHETIC` prefix in all UI, test, and screenshot contexts.

## Realism versus safe public sharing

Realistic structure helps engineers exercise long labels, optional/missing
fields, invalid dates, retry and stale-state recovery, and narrow layouts.
Copying realistic records or choosing ordinary-looking names, addresses, or
references increases the risk that a public reader mistakes a sample for a
real person or civic transaction. CivicNest chooses structural realism, not
identity realism: model meaningful field shapes and failure states with
conspicuously invented values, generic service wording, and explicit
“synthetic”/“demo only” labels. Never add identifiable details merely to make
a screenshot look authentic.

## Review, storage, and removal

Before adding or changing any fixture, the author and reviewer must:

1. Confirm the source is newly invented and identify its owning service/test.
   Do not copy/paste from tickets, emails, exports, screenshots, websites, or
   operational dashboards.
2. Check field names and values for direct identifiers, secrets, endpoint
   URLs, postal/contact data, realistic reference numbers, hidden metadata,
   and text that names a real organization or person. Check all screenshots
   and generated files as well as source.
3. Confirm explicit types, fixed states/inputs, safe `SYNTHETIC`/`DEMO`
   markers, and tests that reproduce the same expected outcome without
   network access or random/time-derived data.
4. Inspect the complete staged diff and `git status`; stage only source,
   tests, and documentation that were reviewed. Never use `git add .` without
   checking the staged file list.

Keep committed fixture source in the directories above. Keep local-only data
in ignored `.env.local` or ignored generated output only when it is itself
safe; ignore rules are not permission to store real personal or production
data locally. Remove obsolete fixture source and its tests in the same change.
Remove generated output with a narrowly targeted cleanup of the named output
directory; do not commit, archive, or relocate it into fixtures. If potentially
sensitive data is found, stop sharing it, remove it from the change and any
local copies under your control, and notify the repository owner so repository
history and any already-published copy can be assessed. A later source
deletion alone does not remove data from Git history.

## Clean-checkout reproduction

The committed example is static TypeScript. Rebuild the same fixture-backed
state from a clean checkout with no external data, endpoint, or generated
fixture step:

```powershell
pnpm install --frozen-lockfile
Copy-Item .env.example .env.local
pnpm exec vitest run src/test/fixtures/community-services.test.ts
pnpm dev
```

The fixture test verifies all five fixed outcome states and their exact
invented values, including `SYNTHETIC-DEMO-` identifiers. `pnpm dev` renders
the workspace's fixed service demo fixtures; use the explicit UI controls to
select empty/success resource results or success/failure form outcomes.
Submit an incomplete form to reproduce validation. The local submission
simulation resolves or rejects immediately and uses no timer or network.
Pending form states are held and released by deferred promises in the service
tests; reproduce them deterministically with:

```powershell
pnpm exec vitest run services/resident-support/index.test.tsx services/permits/index.test.tsx services/community-services/form.test.tsx
```

Local `build/`, `dist/`, coverage, test reports, caches, and `.env.local` are
not fixture inputs and must remain untracked. To check the tracked fixture
set, run:

```powershell
git ls-files src/test/fixtures services/*/demo-fixtures.ts
git status --short --ignored
```

Only reviewed TypeScript fixture sources should appear in the first command;
generated paths should be ignored in the second.
