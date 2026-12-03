# Missed-bin local recovery drill

## Drill scope

This is a local rehearsal, not a production incident, deployment rollback, or
claim of live service recovery. No defective code or artifact was committed
or published. The prior compatible safe state was the committed
Resident Support source at `b67f2cc1e1fb`; other service and shared-package
source was left untouched.

| Drill field                   | Recorded value                                                                                                                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Start                         | 2026-12-03 07:41:10.058 +01:00                                                                                                                                                            |
| Simulated defective candidate | `@civicnest/resident-support`, unversioned workspace source at `b67f2cc1e1fb` with a temporary local fault; the fault itself is not a versioned artifact                                  |
| Fault                         | Temporarily made the selected synthetic `failure` outcome follow the success branch, risking a false confirmation                                                                         |
| Detection signal              | `pnpm exec vitest run services/resident-support/index.test.tsx -t "uses the local synthetic failure outcome without showing false success"`                                               |
| Detection result              | Expected failure: test could not find the named `Missed-bin report failure` region, because the defective branch displayed the success result instead                                     |
| Recovery action               | Removed the temporary condition and restored the original success branch (retry or selected success only); verified `git diff -- services/resident-support/MissedBinReport.tsx` was empty |
| Restored state                | Same compatible committed Resident Support implementation; no independent release selector exists in this single-host repository                                                          |
| Completion                    | 2026-12-03 07:42:53.388 +01:00, after the post-recovery service candidate build, service tests, package version-label test, and unrelated service checks completed                        |
| Recovery duration             | Approximately 103.3 seconds from drill start through post-recovery verification                                                                                                           |

## Verification after restoration

- `pnpm service:prepare resident-support`: service dependency type-check
  passed; all 11 Resident Support tests passed; the candidate JS/CSS build
  completed (37.19 kB JS / 8.60 kB gzip; 10.20 kB CSS / 2.38 kB gzip).
- `pnpm exec vitest run src/app/App.test.tsx`: passed, including the rendered
  unversioned labels for the missed-bin module and shared packages.
- `pnpm exec vitest run services/permits/index.test.tsx services/community-services/index.test.tsx services/community-services/form.test.tsx --maxWorkers=1`:
  all 4 tests passed across the two unrelated service examples.
- `git diff -- services/resident-support/MissedBinReport.tsx` was empty after
  restoration, confirming the drill fault did not remain in the worktree.
- `pnpm check`: passed across lint, boundaries, contracts, all 22 test files
  / 67 tests, formatting, type-check, and the production build.
- Production-preview browser smoke: success, retry recovery, uncertain
  no-retry, visible version labels, and Permits/Community Services headings
  were observed on `/#missed-bin-report`.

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
