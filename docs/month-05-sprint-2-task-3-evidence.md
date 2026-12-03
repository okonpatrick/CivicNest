# Month 5 Sprint 2 Task 3: missed-bin resilience and performance evidence

## Behavior and resilience verification

Run from the repository root with the lockfile-installed dependencies.

| Command                                                                                                | Result                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run services/resident-support/index.test.tsx src/app/ServiceModuleBoundary.test.tsx` | 2 files, 12 tests passed. Covers named navigation and required controls, instructions, invalid summary and field-link focus, controlled submitting state, duplicate activation, local synthetic failure without false success, retry/exhaustion/uncertain transitions, correction/recovered success, reset focus, and safe render fallback. |
| `pnpm typecheck`                                                                                       | Passed.                                                                                                                                                                                                                                                                                                                                     |

Submission tests use a deferred promise so the pending state is observable
without time-based waits. The default local synthetic adapter is exercised with
its selected failure outcome. The injected adapter test submits the same form
twice before resolving the promise and observes exactly one callback. The
render-boundary test throws an error containing internal-looking text and
asserts that the fallback renders only safe guidance while a sibling service
remains available.

Simple check: run the focused Vitest command above.

## Production bundle budget

| Evidence field   | Recorded result                                                                                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Command and mode | `pnpm build`; TypeScript check followed by Vite 7.3.8 production client build.                                                                                                                     |
| Build output     | 47 modules transformed. `dist/assets/index-Dzoe3HRl.js`: 264.99 kB raw, 80.55 kB gzip. `dist/assets/index-DikP4GJh.css`: 10.20 kB raw, 2.38 kB gzip. `dist/index.html`: 0.57 kB raw, 0.33 kB gzip. |
| Measured entry   | Host page loaded at `/#missed-bin-report`; Vite emits one initial JavaScript chunk and one CSS asset for the application.                                                                          |
| Budget source    | [`non-functional-requirements.md`](./non-functional-requirements.md), Performance: initial production JavaScript at most 200 KB gzip and CSS at most 50 KB gzip.                                   |
| Environment      | Local Windows workspace, Node 22.19.0, pnpm 10.17.1, Vite production preview on loopback. Vite's gzip estimates are build-size measurements, not user-field data.                                  |
| Decision         | JavaScript and CSS are within their documented transfer-size budgets; no size-budget remediation is required.                                                                                      |

The standard Vite output is a single eagerly loaded application entry, not a
service-specific missed-bin chunk. A one-off Rollup module attribution ranked
`react-dom-client` and React runtime as the largest source contributors,
followed by `services/resident-support/MissedBinReport.tsx`; the other
synchronous service modules and shared form controls also contribute to that
entry. These are pre-final-minification module attributions, not additive
gzip byte counts. The build does not provide an exact per-service compressed
size, so none is claimed. Splitting all three service modules would require a
host routing/loading decision outside this task; because the measured shared
entry remains below the current JavaScript threshold, no code-splitting change
was made.

## User-perceived loading observation

The production preview was opened at `http://localhost:4173/#missed-bin-report`
in the integrated Chromium browser at a 554 × 528 CSS-pixel viewport. On that navigation, the browser
Navigation Timing API reported `DOMContentLoaded` at 609 ms and `load` at
610 ms; the “Report a missed bin” heading was visible when inspected. Resource
Timing reported the initial JS at 80,846 transferred bytes and CSS at 2,682
transferred bytes. The browser exposed no Largest Contentful Paint entry for
this observation. The load/DOMContentLoaded values are not LCP and are not
compared to the 2.5-second LCP target.

This is one local-browser observation, not a three-run Lighthouse mobile
profile, a percentile, or production/field data. The browser's network/CPU
throttling and cache state were not controlled. The LCP target therefore
remains unverified. Disposition: **scoped follow-up**; Frontend Platform team
and Resident Support service owner should capture the documented three-run
mobile Lighthouse profile and median LCP on the production preview before
claiming conformance. If that measurement exceeds 2.5 seconds, apply the
documented remediation and exception process. No LCP remediation or acceptance
waiver is claimed here.

## Accessibility and responsive findings

| Finding and observed behavior                                                                                                                                                                                                                                                                                                         | Impact and rationale                                                                                                                               | Disposition          | Accountable owner role                                      | Next action                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automated Testing Library checks observe the form labels, required states, help text, `status`/`alert` roles, validation associations, and focus destinations. A prior integrated Chromium keyboard/pointer walkthrough (2026-12-02) observed the validation summary/field links, pending and result focus, and a 3 px focus outline. | DOM assertions cannot establish what a screen reader actually announces or whether announcements are duplicated, interrupted, or omitted.          | **Scoped follow-up** | Service UI team                                             | Walk the invalid, submitting, retryable/non-retryable failure, recovered, and reset sequences with NVDA plus Firefox/Chrome and VoiceOver plus Safari; record announcement and focus outcomes. |
| Integrated Chromium layout inspection at 320 CSS px and 1280 CSS px found document widths of 305 px and 1265 px; the missed-bin entry itself measured 247 px and 267.3 px. The earlier full-journey walkthrough recorded no horizontal overflow at these widths.                                                                      | No horizontal overflow was observed in the tested Chromium widths; 200% zoom and other browser engines were not covered in this observation.       | **Accepted risk**    | Service UI team; Frontend Platform team for shared layout   | Verify 200% zoom and the supported Firefox/Safari matrix before release; reopen if controls clip or page-level horizontal scrolling appears.                                                   |
| DOM tests verify summary/result/failure-region focus. Browser-specific focus behavior was only manually observed in integrated Chromium, including keyboard progression to retry.                                                                                                                                                     | Safari/Firefox focus behavior may differ when a failure or result region replaces the preceding control; no cross-engine manual run was collected. | **Scoped follow-up** | Service UI team; Frontend Platform team for browser support | Repeat invalid-submit, retry-exhaustion, recovered-success, and start-another focus checks in Firefox and Safari and record any remediation.                                                   |

Simple check: repeat the Chromium responsive inspection at 320 and 1280 CSS
pixels, then follow the listed assistive-technology and browser-specific
checks; the latter are not represented as automated passes.
