# Month 5 Sprint 2 handoff: missed-bin release readiness

## Demonstration

Start `pnpm dev` and open the Vite URL with `#missed-bin-report`, typically
`http://localhost:5173/#missed-bin-report`. The form uses fixed fictional
values and an outcome selector. It does not submit a real municipal report,
send network requests, or retain resident information.

- **Success:** complete the fictional fields and submit with the default
  success outcome.
- **Failure and retry recovery:** select **Show failed response**, submit, then
  activate the one allowed retry. The first result is a safe failure; the
  retry resolves to recovered success.
- **Correction recovery:** submit invalid values, follow the summary links,
  correct the form, and submit successfully. The shared lifecycle contract
  records recovery by correction.
- **Uncertain outcome:** select **Show uncertain outcome** and submit. The
  message warns not to resubmit and provides no retry action.

The visible release reference identifies the missed-bin module,
Resident Support, Permits, Community Services, and the approved `@civicnest/ui`,
`@civicnest/design-tokens`, and `@civicnest/utils` dependencies as
**Unversioned workspace source**. This is honest metadata, not a semantic
version or publication claim.

## Architecture and fixture decisions

- The host remains a single Vite application with in-page navigation; the
  report entry is `#missed-bin-report`, not an independently deployed route.
- Resident Support owns report fields, validation, fixtures, synthetic
  adapter, lifecycle mapping, and recovery language. Shared components and
  request-state contracts are consumed through package roots.
- `transitionRequestState` defines legal lifecycle transitions. The
  [architecture decision and transition table](./missed-bin-module-architecture.md)
  documents initial/draft/invalid/submitting/success/failure/recovered,
  one same-payload retry, non-retryable uncertain outcomes, and reset.
- The fixed fictional fixture inventory and safe-data rules are in the
  [synthetic fixture catalogue](./synthetic-fixture-catalogue.md) and
  [synthetic data policy](./synthetic-data-policy.md).
- The host-owned Resident Support error boundary displays a safe fallback
  without exception details and leaves sibling modules rendered.

## Verification evidence

- **Synthetic fixture inventory:** the service-owned fixed values include
  `UNIT 0 / IMAGINARY BLOCK` and a demo-only missed-bin reference, fictional
  weekday permit windows, and a Community learning hall example. The
  [fixture catalogue](./synthetic-fixture-catalogue.md) lists the supported
  states, sample inputs/outcomes, source files, consuming tests, and explicit
  safe-data boundaries for each service.
- **Journey tests:** the focused missed-bin and render-boundary run passed 12
  tests across 2 files; the isolated candidate passed 11 Resident Support
  tests. Tests cover validation/focus, pending and duplicate-submit behavior,
  failure without false success, retry/correction recovery, uncertainty, and
  fallback safety. Commands and detailed results are in the
  [Task 3 evidence record](./month-05-sprint-2-task-3-evidence.md).
- **Performance:** the build entry was 80.55 kB gzip JavaScript / 2.38 kB
  gzip CSS against 200/50 kB limits. Lighthouse mobile LCP runs were
  782.683, 771.010, and 772.391 ms; median 772.391 ms (0.772 s), below the
  2.5 s lab target. This measured the single host page at the missed-bin
  anchor; its LCP candidate was preceding shared content, not the report form.
- **Accessibility:** automated checks cover accessible names, help,
  validation relationships, status roles, and expected focus targets.
  Chromium checks observed no overflow at 320 and 1280 CSS px. Screen-reader
  announcements, Firefox/Safari focus behavior, and 200% zoom remain scoped
  follow-ups with owner roles and next actions in the
  [Task 3 evidence record](./month-05-sprint-2-task-3-evidence.md).
- **Defect isolation:** while the deliberately faulty missed-bin branch was
  active, both Permits and Community Services sample flows rendered their
  results and accepted synthetic requests. The focused detector failed as
  expected; after restoration, the detector, 11 isolated service tests, and
  four sibling tests passed. The
  [recovery drill](./missed-bin-recovery-drill.md) records the active and
  restored checks and the remaining local-only limitations.
- Behavior, resilience, focus, manual accessibility findings, performance
  budget, and the three-run Lighthouse mobile LCP result are in the
  [Task 3 evidence record](./month-05-sprint-2-task-3-evidence.md).
- Resident Support isolated candidate type-check, tests, and artifact
  boundaries are in the [release record](./missed-bin-release-record.md).
- The simulated defective-outcome detection, restoration, duration, and
  unrelated-service verification are in the
  [recovery drill record](./missed-bin-recovery-drill.md).
- In this handoff task, `pnpm service:prepare resident-support` passed with 11
  tests; the version-label app test passed; Permits and Community Services
  tests passed (4 tests). Final `pnpm check` passed lint, boundaries,
  contracts, 22 test files / 67 tests, formatting, type-check, and production
  build.
- The production-preview browser smoke at
  `http://127.0.0.1:4173/#missed-bin-report` exercised success,
  failure/retry/recovered success, and uncertain no-retry. Safe package/module
  labels and both sibling services remained visible.

## Operational readiness and constraints

The release record defines the candidate boundary, checksums, ownership,
approval gates, and implemented local signals. The recovery drill confirms
the repository can detect a false-success defect with a focused test and
restore the prior source state without touching shared contracts or other
service modules.

No separate package manifests, independent semantic versions, immutable
artifact storage, host-side version selection, deployment/promotion
automation, production telemetry, health endpoint, or live rollback exists.
Local smoke/test/build evidence is not an operational production SLO. The
Lighthouse evidence is a simulated mobile lab baseline for the shared host
page; its LCP candidate was outside the missed-bin form.

## Known risks and Month 6 next steps

1. Add real module/package manifests and immutable artifact checksums before
   claiming independently versioned or deployed releases. Keep the existing
   unversioned label until then.
2. If independent deployment is introduced, add host-side compatible version
   selection and test rollback between both prior and candidate modules.
3. Complete NVDA/Firefox/Chrome and VoiceOver/Safari announcement and
   focus checks, plus supported-browser 200% zoom checks; automated DOM tests
   do not establish these behaviors.
4. Repeat the Lighthouse baseline after material host/layout changes and
   collect real-user p75 only after an approved privacy-safe telemetry design
   exists.
5. Keep the local demo synthetic-only and maintain the service-owned fixture
   and isolated recovery test as changes are made.

Simple verification: run the smoke steps in the
[release record](./missed-bin-release-record.md), then run `pnpm check`.
