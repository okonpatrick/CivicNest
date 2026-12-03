# Missed-bin local recovery drill

## Drill scope

This is a local rehearsal, not a production incident, deployment rollback, or
claim of live service recovery. No defective code or artifact was committed
or published. The prior compatible safe state was the committed
Resident Support source at `a8e6b54`; other service and shared-package
source was left untouched.

| Drill field                   | Recorded value                                                                                                                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Start                         | 2026-12-03 07:58:27.749 +01:00                                                                                                                                                            |
| Simulated defective candidate | `@civicnest/resident-support`, unversioned workspace source at `a8e6b54` with a temporary local fault; the fault itself is not a versioned artifact                                       |
| Fault                         | Temporarily made the selected synthetic `failure` outcome follow the success branch, risking a false confirmation                                                                         |
| Detection signal              | `pnpm exec vitest run services/resident-support/index.test.tsx -t "uses the local synthetic failure outcome without showing false success"`                                               |
| Detection result              | Expected failure: test could not find the named `Missed-bin report failure` region, because the defective branch displayed the success result instead                                     |
| Recovery action               | Removed the temporary condition and restored the original success branch (retry or selected success only); verified `git diff -- services/resident-support/MissedBinReport.tsx` was empty |
| Restored state                | Same compatible Resident Support implementation; no independent release selector exists in this single-host repository                                                                    |
| Completion                    | 2026-12-03 08:06:19.278 +01:00, after restoration, candidate preparation, sibling tests, and `pnpm check`                                                                                 |
| Recovery duration             | Approximately 7 minutes 52 seconds from drill start through restored candidate preparation and the aggregate quality gate                                                                 |

## Sibling-service check while the defect was active

With the false-success condition active in `services/resident-support/`,
`pnpm dev --host 127.0.0.1 --port 5173 --strictPort` returned HTTP 200 and
the missed-bin failure-path test detected the defect. Before restoring the
source, I exercised both sibling forms in the same host browser session at
`/#missed-bin-report`:

- **Permits:** requested sample appointment options, selected the fictional
  Community event and `2026-04-15`, and submitted. The sample options rendered
  and the form showed `Synthetic appointment request submitted successfully.
No appointment is reserved.`
- **Community Services:** activated **Retry sample request**, selected
  Community learning hall and `2026-04-15`, entered the fictional purpose
  `Synthetic active-defect drill`, and submitted. The sample resources rendered
  and the form showed `Synthetic facility access request submitted
successfully. No access is booked.`

Both results were observed while the fault was still present; the defect was
then removed immediately. This is a local interactive isolation check, not
production monitoring. It demonstrates that the two sibling examples remain
usable in the shared host while the missed-bin module has the simulated fault.

## Verification after restoration

- Focused missed-bin detector passed after restoration.
- `pnpm service:prepare resident-support`: service dependency type-check
  passed; all 11 Resident Support tests passed; the candidate JS/CSS build
  completed (37.19 kB JS / 8.60 kB gzip; 10.20 kB CSS / 2.38 kB gzip).
- `pnpm exec vitest run services/permits/index.test.tsx services/community-services/index.test.tsx services/community-services/form.test.tsx --maxWorkers=1`:
  all 4 tests passed across the two unrelated service examples.
- `git diff -- services/resident-support/MissedBinReport.tsx` was empty after
  restoration, confirming the drill fault did not remain in the worktree.
- `pnpm check` passed: lint, boundaries, contracts, all 22 test files / 67
  tests, formatting, type-check, and production build. The final build output
  was 265.34 kB raw / 80.58 kB gzip JavaScript and 10.20 kB raw / 2.38 kB
  gzip CSS.
- The production-preview browser smoke recorded in the handoff verifies the
  missed-bin journey; the active-defect sibling interaction results are
  separately captured above.

The repository's isolated `service:prepare` command packages only the selected
service for candidate review; it does not switch a running deployment. The
other two services remained source-independent and passed their owned
behavior tests without changes. This demonstrates local source/build
isolation, not production isolation.

## Blast radius and remaining risk

The injected defect was inside Resident Support's outcome selection. It did
not modify `@civicnest/utils`, UI components, design tokens, Permits, or
Community Services. The existing failure-path behavior test was the detector;
post-recovery candidate preparation and sibling tests were the recovery
checks. A production rollout would still require an immutable versioned
artifact, a host capable of pinning/selecting compatible module artifacts,
and real deployment health signals. None exists here. Browser/screen-reader
compatibility remains a documented manual follow-up.

Simple check: repeat the recovery detector against the current source:

```powershell
pnpm exec vitest run services/resident-support/index.test.tsx -t "uses the local synthetic failure outcome without showing false success"
```

It should pass on the restored source. The deliberately faulty state must not
be reintroduced or committed.
