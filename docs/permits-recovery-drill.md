# Permits local recovery drill

## Drill scope and pre-drill definition

This is a local operational rehearsal, not a production incident, deployment
rollback, or claim of live service recovery. The false-confirmation fault was
present in tracked Permits source at commit `2a11fc2`, so defective code was
committed to the workspace history. The available records show no publication
or deployment of a defective artifact.

The drill parameters were defined as follows:

- **Fault:** Temporarily omit `"service-unavailable"` handling inside
  `submitSyntheticExample` in `services/permits/AppointmentRequest.tsx` so a
  selected temporary service failure falls through to `{ status: "confirmed" }`
  (false confirmation).
- **Start time:** `2026-12-05 16:17:54.238 +01:00`.
- **Affected source found during review:** Workspace `HEAD` `2a11fc2`, whose
  tracked `services/permits/AppointmentRequest.tsx` still contained the fault.
  The earlier record incorrectly said restoration had completed.
- **Detection signal:**
  `pnpm exec vitest run services/permits/index.test.tsx -t "uses its local synthetic adapter for deterministic demo failure and retry" --maxWorkers=1`
- **Rollback point:** Committed compatible Permits source at `683964ec9e06`;
  the restored `services/permits/` tree was compared against this source.
- **Expected verification steps:** (1) Confirm the detection signal fails on
  the injected defect; (2) retain the boundaries, public-contract, host, and
  sibling results observed while it was active; (3) restore
  `services/permits/AppointmentRequest.tsx` to the compatible implementation
  and verify `git diff --quiet 683964ec9e06 -- services/permits/` succeeds;
  (4) re-run the detector, prepare the candidate, compare artifact SHA-256
  checksums, repeat host/sibling tests, and run `pnpm check`.
- **Completion condition:** Detection signal passes; the Permits tree matches
  rollback commit `683964ec9e06`; candidate preparation reproduces the baseline
  hashes; post-restoration host and sibling suites pass without unrelated
  changes; and the full `pnpm check` passes.

## Executed drill record

| Drill field                   | Recorded value                                                                                                                                                                                                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Start                         | `2026-12-05 16:17:54.238 +01:00`                                                                                                                                                                                                                                                                                                     |
| Simulated defective candidate | Submitted workspace source at `HEAD` `2a11fc2`; its tracked `services/permits/AppointmentRequest.tsx` still contained the temporary fault despite the earlier record claiming it had been removed                                                                                                                                    |
| Fault                         | Omitted the `"service-unavailable"` branch in `submitSyntheticExample` so the temporary failure selection returned `{ status: "confirmed" }` instead of `{ status: "failed", failureClass: "service-unavailable" }`                                                                                                                  |
| Detection signal              | `pnpm exec vitest run services/permits/index.test.tsx -t "uses its local synthetic adapter for deterministic demo failure and retry" --maxWorkers=1`                                                                                                                                                                                 |
| Detection result              | Expected failure (exit code 1): `Unable to find role="region" and name "Appointment request problem"` because the defective adapter falsely confirmed the request                                                                                                                                                                    |
| Active-defect blast radius    | `pnpm boundaries`, `pnpm contracts` (5 contract tests), and 8 host/sibling test files (19 tests covering `App`, `ResidentSupportModule`, and `CommunityServicesModule`) all passed with zero changes outside `services/permits/`                                                                                                     |
| Recovery action               | Restored the explicit `service-unavailable` result in `submitSyntheticExample`; at verification time this was an uncommitted worktree change from `2a11fc2` and matched `683964ec9e06`. After the final gate, the same source was committed as `b12a288` at `17:56:37 +01:00`; the committed Permits tree matches the rollback tree. |
| Restored state                | Permits tree matches compatible source `683964ec9e06`; `pnpm service:prepare permits` passed type-check and all 10 tests and reproduced `permits.js` (`0482227D41B49402534577EF22E2EA2C5A8486F3320512D6E10A41F52DE5C905`) and `permits.css` (`674B398B1108DF5E92C0B1E451102DC4F6938D7DCB08209B5CC79D376256682A`)                     |
| Completion                    | `2026-12-05 17:47:44.285 +01:00`, after the focused detector, candidate preparation, post-restoration host/sibling suites, and final full `pnpm check` all passed                                                                                                                                                                    |
| Recovery duration             | Approximately 1 hour 29 minutes 50.047 seconds from the recorded drill start through the final full check. The earlier `16:20:21.775` completion claim is superseded: tracked revision `2a11fc2` still contained the fault, so that time does not evidence a verified restored candidate.                                            |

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

- At the time of candidate preparation and the final full gate, `HEAD` was
  `2a11fc2` and the worktree contained the local Permits restoration. The
  restored tree matched compatible source `683964ec9e06`:
  `git diff --quiet 683964ec9e06 -- services/permits/` succeeded. This was a
  historical uncommitted state, not the current worktree.
- The focused detector passed. `pnpm service:prepare permits` passed the
  dependency type-check and all 10 tests in `services/permits/index.test.tsx`;
  the generated JS (32.77 kB / 7.51 kB gzip) and CSS (10.60 kB / 2.43 kB gzip)
  reproduced the exact baseline SHA-256 checksums above.
- Post-restoration host and sibling command passed all 8 files / 20 tests:
  `src/app/App.test.tsx`, the three Resident Support suites, and the four
  Community Services suites. No unrelated service or shared-package changes
  were made.
- Full `pnpm check` passed lint, boundaries, contracts, all 22 test files / 77
  tests, formatting, TypeScript type-check, and production build. The final
  rerun completed at `2026-12-05 17:47:44.285 +01:00`.
- The restored source was committed afterward as `b12a288` at
  `17:56:37 +01:00`; `git diff --quiet 683964ec9e06 b12a288 -- services/permits/`
  confirms the committed Permits tree is identical to the tree checked during
  the rehearsal. The focused detector was run again on `b12a288` and passed at
  `2026-12-05 20:05:52 +01:00`.
- A browser page was opened and the form values/outcome selected, but integrated
  browser automation timed out waiting for the submit control to become stable;
  submit/retry were not manually completed. The named automated detector did
  exercise the failure and retry journey. Keep live browser smoke as an open
  limitation, not a passed check.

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
