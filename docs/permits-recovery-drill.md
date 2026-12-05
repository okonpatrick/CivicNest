# Permits local recovery drill

## Drill scope and pre-drill definition

This is a local operational rehearsal, not a production incident, deployment
rollback, or claim of live service recovery. No defective code or artifact was
committed or published.

Before injecting the simulated fault, the drill defined the following
parameters:

- **Fault:** Temporarily omit `"service-unavailable"` handling inside
  `submitSyntheticExample` in `services/permits/AppointmentRequest.tsx` so a
  selected temporary service failure falls through to `{ status: "confirmed" }`
  (false confirmation).
- **Start time:** `2026-12-05 16:17:54.238 +01:00`.
- **Affected version:** Simulated defective local candidate
  `@civicnest/permits` (`Unversioned workspace source` at `683964ec9e06` with
  the temporary local fault; not committed or published).
- **Detection signal:**
  `pnpm exec vitest run services/permits/index.test.tsx -t "uses its local synthetic adapter for deterministic demo failure and retry" --maxWorkers=1`
- **Rollback point:** Committed compatible Permits source at `683964ec9e06`
  (`services/permits/AppointmentRequest.tsx`).
- **Expected verification steps:** (1) Confirm the detection signal fails on
  the injected defect; (2) check boundaries, public contracts, host render, and
  unrelated sibling suites while the defect is active; (3) restore
  `services/permits/AppointmentRequest.tsx` to `683964ec9e06` and verify
  `git diff -- services/permits/` is empty; (4) re-run the detector via
  `pnpm service:prepare permits`, verify artifact SHA-256 checksums match the
  baseline candidate, and run `pnpm check`.
- **Completion condition:** Detection signal passes, `git diff -- services/permits/`
  is empty, `pnpm service:prepare permits` produces matching baseline hashes,
  sibling modules pass without modification, and `pnpm check` passes.

## Executed drill record

| Drill field                   | Recorded value                                                                                                                                                                                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Start                         | `2026-12-05 16:17:54.238 +01:00`                                                                                                                                                                                                                                        |
| Simulated defective candidate | `@civicnest/permits`, unversioned workspace source at `683964ec9e06` with a temporary local fault in `services/permits/AppointmentRequest.tsx`                                                                                                                          |
| Fault                         | Omitted the `"service-unavailable"` branch in `submitSyntheticExample` so the temporary failure selection returned `{ status: "confirmed" }` instead of `{ status: "failed", failureClass: "service-unavailable" }`                                                     |
| Detection signal              | `pnpm exec vitest run services/permits/index.test.tsx -t "uses its local synthetic adapter for deterministic demo failure and retry" --maxWorkers=1`                                                                                                                    |
| Detection result              | Expected failure (exit code 1): `Unable to find role="region" and name "Appointment request problem"` because the defective adapter falsely confirmed the request                                                                                                       |
| Active-defect blast radius    | `pnpm boundaries`, `pnpm contracts` (5 contract tests), and 8 host/sibling test files (19 tests covering `App`, `ResidentSupportModule`, and `CommunityServicesModule`) all passed with zero changes outside `services/permits/`                                        |
| Recovery action               | Restored `services/permits/AppointmentRequest.tsx` to `683964ec9e06` (`git checkout -- services/permits/AppointmentRequest.tsx`) and confirmed `git diff -- services/permits/` was empty                                                                                |
| Restored state                | Compatible Permits implementation at `683964ec9e06`; `pnpm service:prepare permits` reproduced `permits.js` (`0482227D41B49402534577EF22E2EA2C5A8486F3320512D6E10A41F52DE5C905`) and `permits.css` (`674B398B1108DF5E92C0B1E451102DC4F6938D7DCB08209B5CC79D376256682A`) |
| Completion                    | `2026-12-05 16:20:21.775 +01:00` upon restored `pnpm service:prepare permits` passing all 10 Permits tests and matching baseline checksums (followed by the full `pnpm check` gate)                                                                                     |
| Recovery duration             | Approximately 2 minutes 28 seconds from drill start through fault detection, active-defect sibling/contract checks, source restoration, and restored candidate preparation                                                                                              |

## Sibling-service and contract check while the defect was active

While the false-confirmation defect was active in
`services/permits/AppointmentRequest.tsx`, the following workspace checks ran
without modifying any shared package, host, or sibling service file:

- `pnpm boundaries`: passed (53 source files; 34 controlled rule tests and 1
  command-level test).
- `pnpm contracts`: passed (68 documented exports across 3 shared packages and 1
  service entry point; consumer TypeScript check passed; 5 tests in
  `src/design-token-contract.test.tsx` passed).
- Host and sibling suites (`pnpm exec vitest run src/app/App.test.tsx services/resident-support/index.test.tsx services/resident-support/demo-fixtures.test.ts services/resident-support/fixture-render.test.tsx services/community-services/index.test.tsx services/community-services/form.test.tsx services/community-services/demo-fixtures.test.ts services/community-services/fixture-render.test.tsx --maxWorkers=1`):
  all 8 test files / 19 tests passed:
  - `src/app/App.test.tsx`: 1 passed (host shell, release reference labels,
    and all three service headings).
  - `services/resident-support/` (`index.test.tsx`, `demo-fixtures.test.ts`,
    `fixture-render.test.tsx`): 14 passed across 3 files, including missed-bin
    failure, retry, and uncertain-outcome flows.
  - `services/community-services/` (`index.test.tsx`, `form.test.tsx`,
    `demo-fixtures.test.ts`, `fixture-render.test.tsx`): 4 passed across 4
    files, including facility-access validation, submission, and recovery.

This verifies at the source, contract, and `jsdom` test level that `@civicnest/ui`,
`@civicnest/design-tokens`, `@civicnest/utils`, Resident Support, and Community
Services remain independently usable when a Permits outcome defect is present
and require no unrelated module changes. (Live interactive browser clicks during
the active fault were not separately executed because `chrome_devtools` MCP was
unavailable in this environment; runtime render-error isolation for Permits is
covered separately by `ServiceModuleBoundary.test.tsx`.)

## Verification after restoration

- `git diff -- services/permits/` returned empty after restoration, confirming
  the simulated fault did not remain in the worktree.
- `pnpm service:prepare permits` passed: dependency type-check on
  `services/permits/index.tsx` passed, all 10 tests in
  `services/permits/index.test.tsx` (including the detector test) passed, and
  `permits.js` (32.77 kB / 7.51 kB gzip) and `permits.css` (10.60 kB / 2.43 kB
  gzip) reproduced exact baseline SHA-256 checksums.
- Final `pnpm check` after all Task 4 documentation updates passed lint,
  boundaries, contracts, all Vitest suites, formatting, TypeScript type-check,
  and production build (recorded in
  [`month-06-sprint-1-permits-module-contract.md`](./month-06-sprint-1-permits-module-contract.md)).

## Blast radius and remaining risk

The injected fault remained strictly inside `services/permits/`. It did not
affect `@civicnest/ui`, `@civicnest/design-tokens`, `@civicnest/utils`, the
host shell, Resident Support, or Community Services.

Remaining risks and operational limits:

- **Single-host deployment boundary:** In production, the repository still
  emits one Vite host bundle (`dist/assets/index-*.js`); `pnpm service:prepare permits`
  builds a local review candidate only and cannot swap or roll back a live
  deployed module.
- **No immutable manifests or registry:** Genuine independent rollback requires
  immutable versioned artifacts, a package/module registry, and host-side
  compatible version pinning before release.
- **No runtime telemetry or live health endpoint:** Detection here relied on
  executing local Vitest tests; there is no production error monitoring or
  synthetic-vs-live canary signal.
- **Open manual UI/accessibility follow-ups:** Validation-summary persistence on
  entering `2026-04-15` (observed 2026-12-05 in desktop Chrome), full Narrator
  speech coverage across all states, and Firefox/Safari/200% zoom checks remain
  open in
  [`month-06-sprint-1-permits-module-contract.md`](./month-06-sprint-1-permits-module-contract.md).

Simple check: repeat the recovery detector against the current restored source:

```powershell
pnpm exec vitest run services/permits/index.test.tsx -t "uses its local synthetic adapter for deterministic demo failure and retry" --maxWorkers=1
```

It should pass on the restored source. Never commit or retain the simulated
fault.
