# Month 6 Sprint 1: Permits module contract

## Decision and scope

| Contract item         | Decision                                                                                                                                                                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Owner                 | Permits service owner is accountable for journey behavior, fixtures, and approval of a Permits candidate. Shared package owners approve changes to their contracts.                                                                                                        |
| Public entry          | Host imports `PermitsModule` from `@civicnest/permits`, resolved in this workspace to `services/permits/index.ts`. The module implementation is private to `services/permits/`.                                                                                            |
| Host integration      | Render the module inside the CivicNest shell, under a Permits-specific host error boundary. Keep shared skip navigation, page navigation, and design tokens. The host owns global navigation and composition; Permits owns the appointment page content and internal flow. |
| Demonstration entry   | Use the shared `/#available-services` entry and give the appointment section a stable `#permits-appointments` anchor. This remains a Vite in-page demonstration, not a standalone route or a real appointment service.                                                     |
| Approved dependencies | `@civicnest/ui` for generic accessible components, `@civicnest/design-tokens` for semantic visual tokens, and `@civicnest/utils` for service-neutral request state and transitions. React remains a host peer dependency in the isolated candidate.                        |
| Private boundary      | Permit eligibility, categories, appointment wording, validation, page composition, fixture shapes and values, adapter/orchestration, and mapping from `RequestState` to resident communication stay in `services/permits/`.                                                |
| Version visibility    | Display the honest current label **Unversioned workspace source**. Identify a candidate by its source commit and artifact checksums in its release record. Do not invent a semantic version or expose environment, provider, or endpoint details.                          |
| Candidate boundary    | `pnpm service:prepare permits` type-checks and tests the permits entry dependency graph and builds `build/service-previews/permits/permits.js` and `permits.css`. This is a local review candidate, not an independently published or deployed release.                    |

This contract is an architecture decision for the existing workspace component
and for subsequent Permits changes. It does not claim that a real appointment
backend, independently deployable route, or runtime module loader exists.

## Implementation alignment

The appointment flow now uses the shared `RequestState` transition contract,
typed Permits-only fixtures, deterministic local availability and submission
outcomes, and distinct safe handling for invalid, retryable, uncertain, and
unexpected adapter outcomes. Empty availability remains a Permits-owned
presentation state, separate from request lifecycle. The CivicNest host wraps
Permits in its own safe render boundary. The release limitations below still
apply: local candidate isolation is not independent deployment or live
rollback.

## Public API and import rules

The host-facing surface is the `PermitsModule` component, with only
presentation composition such as `headingLevel` considered a stable host prop.
No permit form model, request result, validation type, fixture, synthetic
outcome selector, or adapter callback is a host API. Test injection is kept
private to the component's module-local tests; the demonstration controls
select from fixed service-owned outcomes and use a local adapter.

The intended barrel is deliberately small:

```ts
export { PermitsModule } from "./index.tsx";
```

The `services/permits/index.ts` barrel exports only `PermitsModule`.
`consumer-fixtures/permits/index.tsx` verifies that public entry rather than
reaching into permit-owned data. Typed fixtures remain available to Permits
through owner-local relative imports and are not pulled into the host contract.

Permits may import only its own implementation and fixtures plus the three
approved shared package roots above. It must not import another service's
private files, fixtures, or internal types, or import shared-package
implementation paths. Shared components must not gain permit-specific
eligibility, category, field-validation, availability, or recovery behavior.
Run `pnpm boundaries` and `pnpm contracts` to check the workspace's import and
public-contract rules.

## Ownership split

| Concern                                                                                  | Owner                                                  | Contract                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Appointment eligibility, appointment categories, field rules, messages, page composition | Permits service owner                                  | Domain behavior and resident-facing wording are private to Permits.                                                                                                                            |
| Typed synthetic appointment, availability, request, and outcome fixtures                 | Permits service owner                                  | Fixed fictional values only; no real slots, applications, contact data, clock/random outcomes, network, or persistence.                                                                        |
| Local orchestration and failure classification                                           | Permits service owner                                  | Validate, submit, suppress duplicate activation, choose permitted recovery, and map typed outcomes to the common lifecycle. Never turn adapter errors into resident-visible exception details. |
| Accessible controls, navigation primitives, feedback/layout components                   | Shared UI owner (`@civicnest/ui`)                      | Generic accessible behavior; no permit-specific business rules.                                                                                                                                |
| Semantic color, focus, spacing, and typography roles                                     | Shared design-token owner (`@civicnest/design-tokens`) | Consume package-root semantic tokens; do not introduce module-specific raw-token coupling.                                                                                                     |
| `RequestState`, events, and legal transitions                                            | Shared platform contract owner (`@civicnest/utils`)    | Service-neutral lifecycle; no appointment concepts or permits wording in the shared contract.                                                                                                  |
| Global shell, service navigation, boundaries, and displayed release metadata             | Application host owner (`src/app/`)                    | Compose independently owned services and contain a module render failure without owning service workflow rules.                                                                                |

## Resident journey and state mapping

`RequestState` from `@civicnest/utils` describes request lifecycle, not
appointment-search availability. Availability therefore has a separate
Permits-owned typed presentation state. Do not overload `RequestState` or
misrepresent an empty result as an empty request.

| Journey condition                              | State owner / shared state                                                     | Resident-visible condition and permitted action                                                                                                                                                                                      |
| ---------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| No appointment options are available           | Permits availability state: `empty`                                            | Say that no sample appointment options are available. Keep the request form available only if eligible dates can still be entered; clearly explain its synthetic nature. Refresh availability when supported.                        |
| Appointment options are being searched         | Permits availability state: `loading`                                          | Announce that sample appointment options are loading. Prevent duplicate refresh activations; this is separate from submitting an appointment request.                                                                                |
| Availability results are ready                 | Permits availability state: `success`                                          | Present typed fictional options and explanatory text. Selecting a sample option does not reserve a real slot.                                                                                                                        |
| Request is being edited                        | `initial` then `draft`                                                         | Show labelled permit category and preferred-date fields with instructions. Editing after an invalid result marks correction as the recovery method.                                                                                  |
| Invalid submission                             | `invalid` (`failureClass: "invalid-input"`)                                    | Show a named summary linked to each invalid field, focus the summary then the selected field, and describe corrections in permits-owned wording. No request is sent.                                                                 |
| Appointment request is processing              | `submitting`                                                                   | Announce progress, mark the form busy, and prevent second activation. Keep the request payload unchanged until the outcome resolves.                                                                                                 |
| Request is confirmed                           | `success`                                                                      | Show a synthetic confirmation that clearly says no appointment is reserved or transmitted. Focus the named result region. Only a confirmed result may offer “start another example”.                                                 |
| Ordinary retryable request failure             | `failure` with `service-unavailable` and `recoveryAction: "retry-same-action"` | Use safe Permits wording, retain entered values, and allow the single contract-permitted retry of the same request. After retry exhaustion, remove retry and advise contacting the service team.                                     |
| Timeout-like uncertain outcome                 | `failure` with `outcome-uncertain` and `recoveryAction: "contact-service"`     | Say completion could not be confirmed and not to submit again before status is checked. Do not offer blind retry or clear the entered request. The synthetic demonstration uses generic safe guidance, not invented contact details. |
| Unexpected client/request implementation error | `failure` with `unexpected-client-error`                                       | Use safe generic request-failure feedback and contact-service guidance. Keep diagnostic details private; this is not a React rendering exception.                                                                                    |
| Recovered after correction or retry            | `recovered` with `recoveryMethod: "correction"` or `"retry"`                   | Confirm successful completion and identify the recovery route. A correction follows `invalid -> draft -> submitting`; a permitted retry uses the unchanged request identity and follows `failure -> submitting`.                     |
| Unexpected render/lifecycle exception          | Host-owned Permits error boundary; not a `RequestState`                        | Replace only the Permits module with a safe fallback, with no exception, stack, form value, or implementation detail. Link to available services or safe navigation. The sibling modules and shell remain available.                 |

The common transition contract permits one retry for
`service-unavailable`, forbids blind retry for `outcome-uncertain`, and only
allows reset after confirmed success or recovery. It accepts safe message
classes rather than exposing an exception message. Permits must preserve those
rules; changes to retry count or transition semantics require a shared-contract
decision, not a local override.

Request validation and adapter outcomes are expected workflow conditions and
must be rendered by the Permits form. A React error boundary only catches
unexpected rendering/lifecycle failures below its boundary. It does not catch
invalid fields, rejected request promises, event-handler exceptions, or
asynchronous callbacks. Catch and map expected adapter failures in the local
orchestration; do not use an error boundary as request handling.

## Shell reuse versus isolated module

| Approach                                                    | Benefits                                                                                                                                                                                                              | Costs and release impact                                                                                                                                                       |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Self-contained application for Permits                      | Stronger runtime and deployment separation; a module release can be operated independently if actual infrastructure supports it.                                                                                      | Duplicates CivicNest navigation, accessibility patterns, and tokens; adds a separate route/application and deployment lifecycle that this workspace does not have.             |
| Shared CivicNest shell with service boundary (**selected**) | Consistent navigation, accessible shared components, and token compatibility. Ownership, tests, imports, and local candidate preparation remain service-scoped. A Permits render failure can be contained separately. | Production uses one host build; a boundary cannot undo a broken event handler or restore a deployed artifact. Local candidate preparation is not production release isolation. |

Keep the shell integration but prepare Permits as a separately identifiable
candidate. Permits is wrapped in its own host `ServiceModuleBoundary`,
independently of Resident Support and Community Services.

## Release identification and recovery decision

For each review candidate:

1. Record the source commit, module identity, approved shared-package contract
   revisions, and checksums for `permits.js` and `permits.css`. Preserve the
   visible **Unversioned workspace source** label until genuine immutable
   versions are introduced.
2. Run the boundary and public-contract checks, strict selected-entry
   type-check, Permits-owned tests, manual synthetic smoke, and aggregate
   `pnpm check` before promotion. The current
   `pnpm service:prepare permits` provides selected-entry type-check, the
   configured Permits test, and local JS/CSS candidate build; it does not
   replace the full release gate.
3. If a candidate is defective, identify its source revision and artifact
   hashes, compare the regression with the last known compatible Permits
   candidate, and stop promotion. Rebuild or restore only the Permits
   candidate/source. Do not change Resident Support or Community Services to
   compensate for a permits-owned defect.
4. Verify the restored/corrected candidate with Permits tests and preparation,
   `pnpm boundaries`, `pnpm contracts`, and `pnpm check`; exercise the shared
   host with the other service examples. If a shared contract changed, require
   affected shared and consumer checks and package-owner approval.
5. The Permits service owner approves the module candidate; host owner
   approves shell integration; shared-package owners approve any changes to
   their contracts.

The repository can prepare a local module candidate, but it does not have
versioned service package manifests, immutable artifact storage, runtime
version selection, deployment automation, production health telemetry, or a
live rollback operation. Until those exist, recovery means selecting/reverting
the source revision or local candidate before host integration and verifying
the unrelated services against the compatible shared contracts. It does not
mean a deployed module was rolled back independently. A production release
design must add host-side pinning and compatible-version checks before
claiming that a defective deployed Permits release can be reverted while
existing services continue running.

## Implementation baseline for the next measurement task

The same local `pnpm service:prepare permits` process was run before and after
the request-flow implementation. The pre-flow workspace candidate emitted
20.82 kB JavaScript / 4.91 kB gzip and 10.20 kB CSS / 2.38 kB gzip. The
implemented candidate emitted 32.60 kB JavaScript / 7.48 kB gzip and 10.60 kB
CSS / 2.43 kB gzip. This is a local isolated-candidate comparison, not
production transfer size, runtime performance, or a measured standalone page.
The approximately 2.48 kB gzip JavaScript increase is the most visible
candidate-size change; the flow adds request-state orchestration, validation,
and deterministic synthetic availability/outcome handling. Shared React
remains external to this candidate.

**Integrated browser verification (2026-12-03):** Ran the local Vite demo in
Chromium at 320 × 900, 768 × 900, and 1280 × 900 CSS pixels. At each viewport,
keyboard Enter on an empty form focused the validation summary with two field
links. Editing optional details kept both required-field errors and links
visible while focus stayed on the edited field. ArrowDown selection of a
valid category left focus on that control and reduced the summary to the
remaining date error; entering a valid date removed the summary without
stealing focus. A DOM mutation observer recorded the submitting `aria-busy`
state and loading status. Keyboard submission then showed confirmation,
temporary failure with same-request retry and recovery, and timeout-like
uncertainty without a retry action.

At 320, 768, and 1280 px, document `scrollWidth` matched `clientWidth` at
305, 753, and 1265 px (the 15 px difference from viewport width is the
vertical scrollbar). The Permits card measured 273, 336.5, and 309.3 px wide.
The available primary action stayed within the viewport, and visible status
regions had no horizontal overflow. The validation summary, confirmation,
failure, and recovery targets received focus with a computed 3 px blue
outline; the uncertainty state intentionally has no action. This is a
bounded local Chromium geometry and keyboard observation, not a
cross-browser, screen-reader announcement, or zoom audit.

The host build still eagerly loads the shared shell and service modules from
one Vite entry; no independent Permits route or field metric is claimed.

## Month 6 Sprint 1 Task 3: Permits resilience and performance evidence

### Behavior and rendering resilience

Run the focused checks from the repository root:

```powershell
pnpm exec vitest run services/permits/index.test.tsx src/app/ServiceModuleBoundary.test.tsx packages/utils/request-state.test.ts --maxWorkers=1
pnpm service:prepare permits
```

The Permits journey tests exercise landmarks, labels and instructions,
invalid-submit summary/field associations and focus, correction, loading,
duplicate-submit protection, confirmation, ordinary failure/retry/exhaustion,
uncertain outcomes, and adapter rejection without raw diagnostics or false
confirmation. Pending submissions use an injected unresolved promise; three
additional form submissions during that state leave the adapter call count at
one. Failure, uncertainty, and adapter-rejection paths assert that no result
region is shown; re-submission after contact-required uncertainty/rejection
does not call the adapter again. The reviewable shared test source is
[`packages/utils/request-state.test.ts`](../packages/utils/request-state.test.ts).
It covers the permitted correction and same-identity retry paths to
`recovered`, and rejects retry, editing, and reset after uncertainty or
unexpected failure, plus retry and reset after retry exhaustion.

The service-boundary test throws an error containing internal-looking
diagnostic text inside the Permits-configured boundary. It asserts the safe
Permits fallback, absence of the raw error in user-visible content, a
"Return to available services" link, and continued rendering of a sibling
service. React logs the simulated exception to the test console by design;
the fallback does not render it.

Recorded focused verification on 2026-12-05 with
`pnpm exec vitest run services/permits/index.test.tsx src/app/ServiceModuleBoundary.test.tsx packages/utils/request-state.test.ts --maxWorkers=1`:
all 18 tests passed across the Permits journey, Permits error boundary, and
shared request-state contract (10, 2, and 6 tests respectively). The
boundary's expected React error logs were present in stderr; the fallback
assertions passed.

### Build-size budget

| Evidence field             | Recorded result                                                                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Command and mode           | `pnpm build`; TypeScript check followed by Vite 7.3.8 production client build.                                                                                                                                                 |
| Environment                | Local Windows workspace; Node.js 22.19.0 and pnpm 10.17.1.                                                                                                                                                                     |
| Production host output     | 48 modules transformed; `dist/assets/index-C-gzN4ya.js` 271.01 kB raw / 82.08 kB gzip; `dist/assets/index-Nbmz5K6C.css` 10.60 kB raw / 2.43 kB gzip; HTML 0.57 kB raw / 0.33 kB gzip.                                          |
| Isolated Permits candidate | `pnpm service:prepare permits`; `permits.js` 32.77 kB raw / 7.51 kB gzip; `permits.css` 10.60 kB raw / 2.43 kB gzip. React remains a host peer dependency, so this is not the full initial-route transfer.                     |
| Measured entry             | Production preview at `/#permits-appointments`. The hash is an in-page anchor; the host emits one eager JS entry and one CSS asset.                                                                                            |
| Budget source              | [`non-functional-requirements.md`](./non-functional-requirements.md), Performance: initial-route JS ≤ 200 kB gzip, CSS ≤ 50 kB gzip; mobile lab LCP median ≤ 2.5 s.                                                            |
| Decision                   | The host JS and CSS and the isolated candidate JS and CSS are within their respective transfer-size limits. No size remediation or budget exception is needed. This is local build evidence, not production network telemetry. |

For contributor context, a separate production build with temporary
source maps (`pnpm exec vite build --sourcemap --outDir
build/performance-analysis`) showed the largest mapped source as
`react-dom-client.production.js` (625,168 source bytes), followed by the
Permits appointment component (21,839), React production runtime (19,412),
design tokens (17,827), and shared UI forms (16,708). Resident Support and
Community Services source inputs are also present in the eager host build.
These are source-map input lengths, not minified or gzip allocations and
must not be summed as transfer sizes. The isolated candidate confirms the
Permits flow is 7.51 kB gzip JS with React external. If the single host entry
approaches its threshold, route-level splitting is a follow-up requiring a
host routing/loading decision; it is not justified by this below-budget
measurement.

### User-perceived loading observation

Three Lighthouse mobile lab runs on 2026-12-05 used the production preview
built above:

| Run        |                    LCP |
| ---------- | ---------------------: |
| 1          |               826.4 ms |
| 2          |               771.7 ms |
| 3          |               764.7 ms |
| **Median** | **771.7 ms (0.772 s)** |

Reproduction command (use a distinct JSON output path for each run):

```powershell
pnpm dlx lighthouse http://127.0.0.1:4173/#permits-appointments `
  --only-categories=performance --form-factor=mobile --quiet `
  --output=json --output-path="$env:TEMP\permits-lh-1.json" `
  --chrome-path="C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --chrome-flags="--headless=new --no-sandbox"
```

Environment: local Windows workspace, Node.js 22.19.0, pnpm 10.17.1,
Lighthouse 13.7.0, Vite production preview on loopback, and Chrome Headless
158.0.0.0. Mobile emulation used 412 × 823 CSS px, device scale factor 1.75,
Moto G Power (2022) emulated user agent, simulated throttling (150 ms RTT,
1,638.4 Kbps throughput, 4× CPU slowdown), and Lighthouse default storage
reset. These are repeatable local lab observations, not physical-device
results or a real-user p75. The LCP candidate in the first report was the
shared token-reference explanatory paragraph
(`div.welcome > section#token-reference > div.token-demo > p`), not a
Permits-specific element; this hash-entry load therefore measures the eager
host page. The median is below the provisional lab target, with no loading
budget remediation indicated. No standalone module LCP or production
telemetry is claimed.

The 0.772 s median is approximately 1.728 s below the 2.5 s lab target. The
largest measured content is shared host explanatory text, so optimizing it
would affect the host rather than the Permits form. Keep the existing below-
budget decision; no Permits-specific performance remediation is indicated.

### Accessibility observations and follow-up

The [Permits screen-reader practice and observation report](./permits-screen-reader-practice-observations.md)
separates simulated speech examples from injected-event Chromium checks, manual
physical-keyboard observations, partial listener-transcribed Windows Narrator
observations, and untested conditions. The live sessions do not cover every
required state or browser; simulated speech and scripted events are not
substitutes for manual keyboard or assistive-technology evidence.

| Finding and tested condition                                                                                                                                                                                                                                                                                                                                                                                            | Result and impact                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Disposition                                                                                                                                  | Accountable owner role                               | Next action                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Integrated browser keyboard-event observation on 2026-12-03 at `/#permits-appointments`, 683 × 528 CSS px; injected Enter on empty submit, Tab/Enter on the first summary link, then keyboard correction and Enter submission.                                                                                                                                                                                          | In Code 1.144.0's integrated Chromium 150.0.7871.250, focus moved to the summary, then the category control, then the result region. The result had a computed 3 px outline (`rgb(0, 95, 204)`). It demonstrates the focus path under scripted/injected events in this Chromium build only; it is not a physical-keyboard or cross-browser audit.                                                                                                                                                                                                                                                                                                           | **Observed via injected events in one browser**; other engines and unscripted input are distinct.                                            | Permits service UI owner                             | Keep distinct from physical-keyboard runs; repeat with physical keyboard in supported Firefox and Safari, and at 200% zoom, and record any lost or obscured focus.                                                                                                    |
| Manual physical-keyboard observation on 2026-12-05: Windows 11 Pro 10.0.26100 (build 26100), desktop Google Chrome (exact version, zoom level, and viewport not recorded; mouse avoidance and NVDA state unconfirmed). Physical keyboard exercised empty submit, first summary link (“Permit category: …”), selecting “Community event”, entering `2026-04-15` in Preferred appointment date, and confirmed submission. | Focus moved with a visible focus indicator to the validation summary heading, Permit category control (retaining focus and clearing the category error while leaving the date error), Preferred appointment date input (retaining focus), and Appointment request result region. However, the validation summary remained visible after entering `2026-04-15` rather than disappearing, which requires verification against expected validation-state behavior. Missing browser version/zoom/viewport, unconfirmed NVDA/mouse status, and untested failure, uncertainty, availability, and reset states limit confidence to the tested desktop Chrome path. | **Observed in desktop Chrome / follow-up open** (validation-summary persistence and missing environment/state details require verification). | Permits service UI owner                             | Investigate why the validation summary remained visible after entering `2026-04-15`; re-run physical-keyboard check with Chrome version, zoom/viewport, and keyboard-only/no-AT state recorded, and cover failure, uncertainty, reset, 200% zoom, and Firefox/Safari. |
| Partial live session on 2026-12-05: Windows 11 Pro build 26100, Chrome 158.0.8127.89, Narrator package 10.0.26100.1; settings/verbosity not captured. Listener transcribed navigation and empty-submit output; no audio recording retained.                                                                                                                                                                             | Narrator said “Browse available services” with that hyperlink focused. With “Appointment request” focused, it said “Heading level 4. Appointment options.” After empty submission it said “Scan. check the appointment request. Reaching landmark”; the validation summary and two error links appeared in Chrome’s accessibility tree, but focus was reported elsewhere and UIA exposed an unnamed Chrome group. Loading, confirmation, failure, uncertainty, and recovery remain untested.                                                                                                                                                                | **Partial observation / required evidence outstanding**                                                                                      | Accessibility owner / Service UI team                | Repeat with Narrator settings recorded; resolve speech/focus mismatch and capture validation, loading, confirmation, retryable failure, uncertainty, and recovery speech and focus. Keep untested states open.                                                        |
| Responsive browser observations at 320, 768, and 1280 CSS px, including invalid, loading, success, failure/retry, and uncertain states (see integrated browser verification above).                                                                                                                                                                                                                                     | No document horizontal overflow was observed; available actions and status text remained within the card, and focus outlines were visible in Chromium. 200% zoom and Firefox/Safari layout/focus were not measured; clipping under those conditions remains a possible usability impact.                                                                                                                                                                                                                                                                                                                                                                    | **Accepted risk** for the measured Chromium widths; zoom/cross-browser coverage is scoped follow-up.                                         | Frontend Platform owner and Permits service UI owner | Before release, repeat at 200% zoom and in supported Firefox/Safari; reopen if actions, errors, or focus rings clip.                                                                                                                                                  |

Completion status: the shared recovery-transition source is available for
review and the focused automated run passed. Distinct accessibility evidence
items are recorded above: injected-event Chromium focus checks (2026-12-03), a
manual physical-keyboard check in desktop Google Chrome (2026-12-05), and a
partial actual Windows Narrator session (2026-12-05). The overall accessibility
task remains incomplete: the manual keyboard check left Chrome version, zoom,
viewport, and mouse/NVDA confirmation unrecorded and observed the validation
summary remaining visible after entering `2026-04-15`; in the Narrator session,
only navigation and empty-submit validation speech were transcribed, validation
focus is unclear, and loading, confirmation, failure, uncertainty, and recovery
announcements remain **not tested** (with Narrator settings/verbosity and an
audio recording also outstanding); and Firefox, Safari, and 200% zoom remain
**not tested**. Keep these follow-ups open until the validation-summary
persistence and speech/focus mismatch are reviewed and complete sessions record
all required states under documented configurations.

Simple checks: run the two commands in the behavior section, `pnpm build`,
and the three-run Lighthouse command above. The boundary test asserts the
fallback behavior; assistive-technology and cross-browser checks remain
manual follow-ups and are not represented as automated passes.

## Month 6 Sprint 1 Task 4: Portfolio demo, release, recovery, and handoff

### Portfolio demonstration and safe version visibility

Start `pnpm dev` (or `pnpm build` then `pnpm preview`) and open
`http://localhost:5173/#permits-appointments` (or `http://127.0.0.1:4173/#permits-appointments`).
The shared welcome note, release reference note, and Permits appointment copy
state that the demonstration uses fictional data, does not contact a municipal
service, and does not reserve a real appointment.

- **Safe version visibility (`#token-reference`):** Displays
  `Unversioned workspace source` for `Permits module`, `@civicnest/ui`,
  `@civicnest/design-tokens`, `@civicnest/utils`, and the sibling modules, with
  no environment configuration, secrets, internal endpoints, or provider
  metadata (`src/app/demo-release.ts`, `src/app/App.tsx`).
- **Deterministic availability:** Select **Show no sample windows** or **Show
  fictional windows** and activate **Search sample availability** to view empty
  and fictional weekday window states without reserving slots.
- **Invalid and correction recovery:** Submit the blank form to focus **Check
  the appointment request**, follow its field links, choose **Community event**,
  enter `2026-04-15`, and submit to reach `recovered` (`recovered after
correction`) with `DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001`.
- **Confirmed success:** Select **Community event**, enter `2026-04-15`, keep
  **Show confirmed response**, and submit to reach `success` with the
  no-booking notice. Activate **Start another example** to reset.
- **Retryable failure and retry recovery:** Select **Show temporary service
  failure**, submit valid fictional values to reach the safe failure region,
  and activate **Retry the same appointment request** once to reach `recovered`
  (`recovered after retry`).
- **Timeout-like uncertainty:** Select **Show uncertain outcome** and submit to
  confirm the guidance not to resubmit before status is checked, with no retry
  button rendered.

### Isolated release record

See [`permits-release-record.md`](./permits-release-record.md) for the complete
candidate release record:

- **Candidate boundary and revision:** `@civicnest/permits` (`services/permits/index.ts`),
  prepared before the restoration commit from a local worktree tree matching
  `683964ec9e06` for `services/permits/`; that same source was later committed
  as `b12a288`. Candidate prepared via `pnpm service:prepare permits` (11 modules,
  `permits.js` 32.77 kB / 7.51 kB gzip, SHA-256
  `0482227D41B49402534577EF22E2EA2C5A8486F3320512D6E10A41F52DE5C905`;
  `permits.css` 10.60 kB / 2.43 kB gzip, SHA-256
  `674B398B1108DF5E92C0B1E451102DC4F6938D7DCB08209B5CC79D376256682A`; React
  external).
- **Promotion gates and approval:** `pnpm boundaries`, `pnpm contracts`,
  `pnpm service:prepare permits` (10 owned tests passed), and `pnpm check`
  (22 test files / 77 tests passed) are recorded as local gate evidence; formal
  service/host owner approval remains pending, and no publication or deployment
  exists.
- **Smoke procedure and operational limits:** Defines the manual smoke sequence,
  local health signals (`typecheck`, `lint`, `boundaries`, `contracts`, `test`,
  `service:prepare permits`, `ServiceModuleBoundary`), and explicit limits of
  repository-only evidence (no production telemetry, health endpoint, registry,
  or live rollback).

### Recovery drill result

See [`permits-recovery-drill.md`](./permits-recovery-drill.md) for the complete
rehearsal record:

- **Pre-drill fault and signal:** The false-confirmation fault was present in
  tracked `services/permits/AppointmentRequest.tsx` at workspace commit
  `2a11fc2` (`submitSyntheticExample` omitted the `"service-unavailable"`
  branch). The fault was committed to workspace history but no defective
  publication or deployment is recorded. The rehearsal start was
  `2026-12-05 16:17:54.238 +01:00`; rollback point `683964ec9e06`.
- **Detection and blast radius:** The focused detector
  (`pnpm exec vitest run services/permits/index.test.tsx -t "uses its local synthetic adapter for deterministic demo failure and retry" --maxWorkers=1`)
  failed as expected (`Unable to find role="region" and name "Appointment request problem"`).
  While the defect was active, `pnpm boundaries`, `pnpm contracts` (5 tests),
  and 8 host/sibling test files / 19 tests (`App.test.tsx`, `ResidentSupportModule`,
  and `CommunityServicesModule`) all passed with zero changes outside
  `services/permits/`.
- **Restoration and elapsed time:** Restored the adapter to the compatible
  implementation in `683964ec9e06`; `git diff --quiet 683964ec9e06 --
services/permits/` succeeds. Candidate preparation passed its dependency
  type-check and all 10 Permits tests and reproduced the baseline artifact
  hashes. The post-restoration host/sibling suites passed 8 files / 20 tests.
  The final `pnpm check` passed lint, boundaries, contracts, all 22 test files /
  77 tests, formatting, TypeScript type-check, and production build at
  `2026-12-05 17:47:44.285 +01:00`, 1 hour 29 minutes 50.047 seconds after the
  recorded start. The earlier `16:20:21.775` completion claim is superseded:
  tracked revision `2a11fc2` still contained the fault, so that time does not
  evidence a verified restored candidate. These checks ran later, before commit
  `b12a288`, created at `17:56:37 +01:00`; the committed Permits tree matches
  the tested local source tree and rollback point exactly.

### Known limitations

- **Single host production build:** `pnpm build` emits one eager Vite bundle
  (`dist/assets/index-*.js`); `pnpm service:prepare permits` builds a local
  review artifact only and does not support runtime module swapping or live
  rollback.
- **No registry, telemetry, or live health endpoint:** Immutable module
  manifests, artifact registries, host-side version pinning, deployment
  automation, production error telemetry, and live rollback do not exist in
  this workspace.
- **Synthetic-only workflow:** All fixtures and outcomes are local and
  fictional; backend idempotency, real booking confirmation, and real status
  lookup are out of scope.
- **Open accessibility and live-browser items:** Validation-summary persistence
  after entering `2026-04-15` (reported in the 2026-12-05 desktop Chrome
  physical-keyboard check), full Narrator state/speech verification, and
  Firefox/Safari/200% zoom checks remain open in
  [Accessibility observations and follow-up](#accessibility-observations-and-follow-up).
  In Task 4, the local page accepted the fictional form values and temporary-
  failure selection, but browser automation timed out before submit/retry could
  be completed. This is not a live-browser smoke pass. The named `jsdom`
  detector exercised failure and retry through recovery; the manual browser
  smoke remains open, alongside the prior 2026-12-03 Chromium and 2026-12-05
  desktop Chrome evidence. The focused detector was also rerun against commit
  `b12a288` and passed at `2026-12-05 20:05:52 +01:00`.

### Integration assumptions for the facility-access module

Future Sprint 2 work on the facility-access journey
(`@civicnest/community-services` in `services/community-services/`) should build
on these validated assumptions from Permits:

1. **Barrel and private module boundary:** Export only
   `CommunityServicesModule` (and presentation props such as `headingLevel`)
   from `services/community-services/index.ts`. Keep facility lists,
   validation rules, fixtures (`services/community-services/demo-fixtures.ts`),
   and local adapters private to `services/community-services/` and verified by
   `pnpm boundaries` and `pnpm contracts`.
2. **Approved shared-package roots only:** Import UI primitives from
   `@civicnest/ui`, semantic and focus tokens from `@civicnest/design-tokens`
   (using `civicNestFocusRingTokens.colorOnLightSurface` /
   `colorOnDarkSurface` and `civicNestSemanticTokens` rather than deprecated
   tokens), and lifecycle contracts from `@civicnest/utils`. Never import
   private files from `services/permits/` or `services/resident-support/`.
3. **Adopt `RequestState` and `transitionRequestState`:** Currently,
   `services/community-services/index.tsx` still manages a local
   `"empty" | "submitting" | "success" | "failure"` union. Migrate facility
   access onto the shared `RequestState` lifecycle (`initial`, `draft`,
   `invalid`, `submitting`, `success`, `failure`, `recovered`), keep resource
   availability presentation state separate from `RequestState`, suppress
   duplicate submissions while `submitting`, allow one same-request retry on
   `service-unavailable`, and forbid blind retry on `outcome-uncertain`.
4. **Host `ServiceModuleBoundary` wrapping:** In `src/app/App.tsx`, wrap
   `<CommunityServicesModule headingLevel={3} />` in its own
   `ServiceModuleBoundary` with safe facility-access fallback copy (matching
   Resident Support and Permits) so an unexpected rendering exception leaves
   sibling services usable and exposes no raw diagnostics.
5. **Safe version visibility and synthetic-only data:** Keep `Community Services`
   and shared packages labelled `Unversioned workspace source` in
   `src/app/demo-release.ts` until real immutable manifests exist, keep all
   facility examples conspicuously synthetic, and never surface environment
   settings, endpoints, credentials, or resident PII.
6. **Independent candidate and recovery gate:** Use
   `pnpm service:prepare community-services` (`index.test.tsx` and
   `form.test.tsx`) as the module-scoped preparation gate and maintain at least
   one unmocked default-adapter failure-detection test so facility-access
   regressions can be detected and reverted without touching Permits or Resident
   Support.

## Month 6 Sprint 1 Task 4: Portfolio demo, release, recovery, and handoff

### Portfolio demonstration and safe version visibility

Start `pnpm dev` (or `pnpm build` then `pnpm preview`) and open
`http://localhost:5173/#permits-appointments` (or `http://127.0.0.1:4173/#permits-appointments`).
The shared welcome note, release reference note, and Permits appointment copy
state that the demonstration uses fictional data, does not contact a municipal
service, and does not reserve a real appointment.

- **Safe version visibility (`#token-reference`):** Displays
  `Unversioned workspace source` for `Permits module`, `@civicnest/ui`,
  `@civicnest/design-tokens`, `@civicnest/utils`, and the sibling modules, with
  no environment configuration, secrets, internal endpoints, or provider
  metadata (`src/app/demo-release.ts`, `src/app/App.tsx`).
- **Deterministic availability:** Select **Show no sample windows** or **Show
  fictional windows** and activate **Search sample availability** to view empty
  and fictional weekday window states without reserving slots.
- **Invalid and correction recovery:** Submit the blank form to focus **Check
  the appointment request**, follow its field links, choose **Community event**,
  enter `2026-04-15`, and submit to reach `recovered` (`recovered after
correction`) with `DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001`.
- **Confirmed success:** Select **Community event**, enter `2026-04-15`, keep
  **Show confirmed response**, and submit to reach `success` with the
  no-booking notice. Activate **Start another example** to reset.
- **Retryable failure and retry recovery:** Select **Show temporary service
  failure**, submit valid fictional values to reach the safe failure region,
  and activate **Retry the same appointment request** once to reach `recovered`
  (`recovered after retry`).
- **Timeout-like uncertainty:** Select **Show uncertain outcome** and submit to
  confirm the guidance not to resubmit before status is checked, with no retry
  button rendered.

### Isolated release record

See [`permits-release-record.md`](./permits-release-record.md) for the complete
candidate release record:

- **Candidate boundary and revision:** `@civicnest/permits` (`services/permits/index.ts`),
  prepared before the restoration commit from a local worktree tree matching
  `683964ec9e06` for `services/permits/`; that same source was later committed
  as `b12a288`. Candidate prepared via `pnpm service:prepare permits` (11 modules,
  `permits.js` 32.77 kB / 7.51 kB gzip, SHA-256
  `0482227D41B49402534577EF22E2EA2C5A8486F3320512D6E10A41F52DE5C905`;
  `permits.css` 10.60 kB / 2.43 kB gzip, SHA-256
  `674B398B1108DF5E92C0B1E451102DC4F6938D7DCB08209B5CC79D376256682A`; React
  external).
- **Promotion gates and approval:** `pnpm boundaries`, `pnpm contracts`,
  `pnpm service:prepare permits` (10 owned tests passed), and `pnpm check`
  (22 test files / 77 tests passed) are recorded as local gate evidence; formal
  service/host owner approval remains pending, and no publication or deployment
  exists.
- **Smoke procedure and operational limits:** Defines the manual smoke sequence,
  local health signals (`typecheck`, `lint`, `boundaries`, `contracts`, `test`,
  `service:prepare permits`, `ServiceModuleBoundary`), and explicit limits of
  repository-only evidence (no production telemetry, health endpoint, registry,
  or live rollback).

### Recovery drill result

See [`permits-recovery-drill.md`](./permits-recovery-drill.md) for the complete
rehearsal record:

- **Pre-drill fault and signal:** The false-confirmation fault was present in
  tracked `services/permits/AppointmentRequest.tsx` at workspace commit
  `2a11fc2` (`submitSyntheticExample` omitted the `"service-unavailable"`
  branch). The fault was committed to workspace history but no defective
  publication or deployment is recorded. The rehearsal start was
  `2026-12-05 16:17:54.238 +01:00`; rollback point `683964ec9e06`.
- **Detection and blast radius:** The focused detector
  (`pnpm exec vitest run services/permits/index.test.tsx -t "uses its local synthetic adapter for deterministic demo failure and retry" --maxWorkers=1`)
  failed as expected (`Unable to find role="region" and name "Appointment request problem"`).
  While the defect was active, `pnpm boundaries`, `pnpm contracts` (5 tests),
  and 8 host/sibling test files / 19 tests (`App.test.tsx`, `ResidentSupportModule`,
  and `CommunityServicesModule`) all passed with zero changes outside
  `services/permits/`.
- **Restoration and elapsed time:** Restored the adapter to the compatible
  implementation in `683964ec9e06`; `git diff --quiet 683964ec9e06 --
services/permits/` succeeds. Candidate preparation passed its dependency
  type-check and all 10 Permits tests and reproduced the baseline artifact
  hashes. The post-restoration host/sibling suites passed 8 files / 20 tests.
  The final `pnpm check` passed lint, boundaries, contracts, all 22 test files /
  77 tests, formatting, TypeScript type-check, and production build at
  `2026-12-05 17:47:44.285 +01:00`, 1 hour 29 minutes 50.047 seconds after the
  recorded start. The earlier `16:20:21.775` completion claim is superseded:
  tracked revision `2a11fc2` still contained the fault, so that time does not
  evidence a verified restored candidate. These checks ran later, before commit
  `b12a288`, created at `17:56:37 +01:00`; the committed Permits tree matches
  the tested local source tree and rollback point exactly.

### Known limitations

- **Single host production build:** `pnpm build` emits one eager Vite bundle
  (`dist/assets/index-*.js`); `pnpm service:prepare permits` builds a local
  review artifact only and does not support runtime module swapping or live
  rollback.
- **No registry, telemetry, or live health endpoint:** Immutable module
  manifests, artifact registries, host-side version pinning, deployment
  automation, production error telemetry, and live rollback do not exist in
  this workspace.
- **Synthetic-only workflow:** All fixtures and outcomes are local and
  fictional; backend idempotency, real booking confirmation, and real status
  lookup are out of scope.
- **Open accessibility and live-browser items:** Validation-summary persistence
  after entering `2026-04-15` (reported in the 2026-12-05 desktop Chrome
  physical-keyboard check), full Narrator state/speech verification, and
  Firefox/Safari/200% zoom checks remain open in
  [Accessibility observations and follow-up](#accessibility-observations-and-follow-up).
  In Task 4, the local page accepted the fictional form values and temporary-
  failure selection, but browser automation timed out before submit/retry could
  be completed. This is not a live-browser smoke pass. The named `jsdom`
  detector exercised failure and retry through recovery; the manual browser
  smoke remains open, alongside the prior 2026-12-03 Chromium and 2026-12-05
  desktop Chrome evidence. The focused detector was also rerun against commit
  `b12a288` and passed at `2026-12-05 20:05:52 +01:00`.

### Integration assumptions for the facility-access module

Future Sprint 2 work on the facility-access journey
(`@civicnest/community-services` in `services/community-services/`) should build
on these validated assumptions from Permits:

1. **Barrel and private module boundary:** Export only
   `CommunityServicesModule` (and presentation props such as `headingLevel`)
   from `services/community-services/index.ts`. Keep facility lists,
   validation rules, fixtures (`services/community-services/demo-fixtures.ts`),
   and local adapters private to `services/community-services/` and verified by
   `pnpm boundaries` and `pnpm contracts`.
2. **Approved shared-package roots only:** Import UI primitives from
   `@civicnest/ui`, semantic and focus tokens from `@civicnest/design-tokens`
   (using `civicNestFocusRingTokens.colorOnLightSurface` /
   `colorOnDarkSurface` and `civicNestSemanticTokens` rather than deprecated
   tokens), and lifecycle contracts from `@civicnest/utils`. Never import
   private files from `services/permits/` or `services/resident-support/`.
3. **Adopt `RequestState` and `transitionRequestState`:** Currently,
   `services/community-services/index.tsx` still manages a local
   `"empty" | "submitting" | "success" | "failure"` union. Migrate facility
   access onto the shared `RequestState` lifecycle (`initial`, `draft`,
   `invalid`, `submitting`, `success`, `failure`, `recovered`), keep resource
   availability presentation state separate from `RequestState`, suppress
   duplicate submissions while `submitting`, allow one same-request retry on
   `service-unavailable`, and forbid blind retry on `outcome-uncertain`.
4. **Host `ServiceModuleBoundary` wrapping:** In `src/app/App.tsx`, wrap
   `<CommunityServicesModule headingLevel={3} />` in its own
   `ServiceModuleBoundary` with safe facility-access fallback copy (matching
   Resident Support and Permits) so an unexpected rendering exception leaves
   sibling services usable and exposes no raw diagnostics.
5. **Safe version visibility and synthetic-only data:** Keep `Community Services`
   and shared packages labelled `Unversioned workspace source` in
   `src/app/demo-release.ts` until real immutable manifests exist, keep all
   facility examples conspicuously synthetic, and never surface environment
   settings, endpoints, credentials, or resident PII.
6. **Independent candidate and recovery gate:** Use
   `pnpm service:prepare community-services` (`index.test.tsx` and
   `form.test.tsx`) as the module-scoped preparation gate and maintain at least
   one unmocked default-adapter failure-detection test so facility-access
   regressions can be detected and reverted without touching Permits or Resident
   Support.

## Verification

For the design, candidate preparation, release/drill records, and current
workspace boundary, a reviewer can run:

```powershell
pnpm boundaries
pnpm contracts
pnpm service:prepare permits
pnpm check
```

These commands verify current repository behavior and candidate generation;
they do not prove a future independent deployment. The module-specific
journey tests, request-state recovery checks, and Permits error-boundary test
passed alongside the full `pnpm check` gate (lint, boundaries, contracts,
22 test files / 77 tests, formatting, type-check, and Vite production build).
Actual screen-reader observations and cross-browser/zoom checks remain manual
follow-ups and are not covered by these commands.
