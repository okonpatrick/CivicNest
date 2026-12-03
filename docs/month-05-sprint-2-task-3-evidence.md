# Month 5 Sprint 2 Task 3: missed-bin resilience and performance evidence

## Review snapshot

- **Journey and resilience:** the focused Testing Library suite covers form
  labels and instructions, invalid-summary focus and correction, controlled
  pending state, duplicate activation, local failure without false success,
  retry limits, uncertain outcomes, recovered success, and safe render
  fallback. `pnpm service:prepare resident-support` passes all 11 service
  tests; the boundary suite brings the earlier focused result to 12 tests.
- **Bundle budget:** `pnpm build` produced 80.55 kB gzip JavaScript and
  2.38 kB gzip CSS against 200 kB and 50 kB limits.
- **Mobile loading:** three production-preview Lighthouse runs reported LCP
  782.683, 771.010, and 772.391 ms; median 772.391 ms (0.772 s), below the
  2.5 s lab-baseline target. The LCP candidate is shared host content, not the
  missed-bin form, so this is not a standalone-module or field-performance
  claim.
- **Manual accessibility:** screen-reader announcement behavior and
  cross-browser focus/200% zoom remain scoped follow-ups; tested Chromium
  widths had no horizontal overflow. Owners and next actions are recorded
  below.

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

The production build was served with `pnpm preview --host 127.0.0.1 --port
4173 --strictPort`; Lighthouse measured the documented hash entry
`http://127.0.0.1:4173/#missed-bin-report`. The earlier integrated-browser
observation at a 554 × 528 CSS-pixel viewport reported `DOMContentLoaded` at
609 ms and `load` at 610 ms, with the report heading visible on inspection.
Those Navigation Timing values are retained as a separate observation only;
they are not LCP and are not compared to the LCP budget.

Three consecutive Lighthouse mobile performance runs were collected against
the production preview after `pnpm build`:

| Run                       |                      LCP |
| ------------------------- | -----------------------: |
| 1                         |               782.683 ms |
| 2                         |               771.010 ms |
| 3                         |               772.391 ms |
| **Median (lab baseline)** | **772.391 ms (0.772 s)** |

Measurement command (output paths differed per run):

```powershell
pnpm dlx lighthouse http://127.0.0.1:4173/#missed-bin-report `
  --only-categories=performance --form-factor=mobile --output=json `
  --output-path=<run-output.json> `
  --chrome-path="C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --chrome-flags="--headless=new --no-sandbox"
```

Environment and assumptions: Lighthouse CLI 13.7.0; local Windows preview
and Chrome Headless 158.0.0.0; Lighthouse mobile emulation at 412 × 823 CSS
pixels, device scale factor 1.75, Moto G Power (2022) emulated user agent,
simulated throttling (150 ms RTT, 1,638.4 Kbps throughput, 4× CPU slowdown).
Storage reset used Lighthouse defaults. This is a local lab measurement with
simulated mobile constraints, not a physical-device run or production/field
measurement.

The three-run median is below the documented 2.5-second LCP target by
approximately 1.728 seconds. This meets the provisional **three-run lab
baseline** threshold; it does not establish a field p75 or production
conformance. No performance-budget remediation or exception is required for
this measurement.

Scope limitation: CivicNest is a single-page host and `#missed-bin-report` is
an in-page anchor, not an independently routed module. Lighthouse reported the
LCP candidate as the explanatory paragraph in the preceding shared token
reference (`div.welcome > section#token-reference > div.token-demo > p`), not
the missed-bin form heading. Thus this result measures the initial host-page
load when entered at the missed-bin anchor, not a standalone service chunk or
an isolated form render. The build remains one eagerly loaded JS/CSS entry;
Vite does not provide a separate module LCP. Keep this limitation explicit
when comparing future results. The separate earlier browser inspection did
find the report heading visible at the hash entry.

## Accessibility and responsive findings

| Finding and observed behavior                                                                                                                                                                                                                                                                                                         | Impact and rationale                                                                                                                               | Disposition          | Accountable owner role                                      | Next action                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automated Testing Library checks observe the form labels, required states, help text, `status`/`alert` roles, validation associations, and focus destinations. A prior integrated Chromium keyboard/pointer walkthrough (2026-12-02) observed the validation summary/field links, pending and result focus, and a 3 px focus outline. | DOM assertions cannot establish what a screen reader actually announces or whether announcements are duplicated, interrupted, or omitted.          | **Scoped follow-up** | Service UI team                                             | Walk the invalid, submitting, retryable/non-retryable failure, recovered, and reset sequences with NVDA plus Firefox/Chrome and VoiceOver plus Safari; record announcement and focus outcomes. |
| Integrated Chromium layout inspection at 320 CSS px and 1280 CSS px found document widths of 305 px and 1265 px; the missed-bin entry itself measured 247 px and 267.3 px. The earlier full-journey walkthrough recorded no horizontal overflow at these widths.                                                                      | No horizontal overflow was observed in the tested Chromium widths; 200% zoom and other browser engines were not covered in this observation.       | **Accepted risk**    | Service UI team; Frontend Platform team for shared layout   | Verify 200% zoom and the supported Firefox/Safari matrix before release; reopen if controls clip or page-level horizontal scrolling appears.                                                   |
| DOM tests verify summary/result/failure-region focus. Browser-specific focus behavior was only manually observed in integrated Chromium, including keyboard progression to retry.                                                                                                                                                     | Safari/Firefox focus behavior may differ when a failure or result region replaces the preceding control; no cross-engine manual run was collected. | **Scoped follow-up** | Service UI team; Frontend Platform team for browser support | Repeat invalid-submit, retry-exhaustion, recovered-success, and start-another focus checks in Firefox and Safari and record any remediation.                                                   |

Simple check: repeat the Chromium responsive inspection at 320 and 1280 CSS
pixels, then follow the listed assistive-technology and browser-specific
checks; the latter are not represented as automated passes.
