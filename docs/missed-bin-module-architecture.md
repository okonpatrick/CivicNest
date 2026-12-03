# Missed-bin reporting module boundary

## Design decision

- **Status:** Sprint 2 implementation baseline; verification is recorded in
  `month-05-sprint-2-task-3-evidence.md`
- **Owner:** Resident Support service owner
- **Scope:** The fictional missed-bin reporting journey in
  `services/resident-support/`; this does not add a real municipal endpoint,
  deployment system, or router.

The missed-bin report is an independently owned feature within the Resident
Support service module. Resident Support owns its form, report categories,
collection context, validation rules, resident-facing language, fixtures,
submission orchestration, and mapping between request lifecycle states and
shared presentation components. It must not move this business behavior into
`packages/`, or depend on the Permits or Community Services modules.

The module consumes the approved shared design-token, UI, and utility APIs
through `@civicnest/design-tokens`, `@civicnest/ui`, and `@civicnest/utils`
only. Semantic tokens define visual roles; shared components supply accessible
controls, navigation, feedback, and layout primitives. Those components must
remain service-neutral. The service maps its own states and wording onto their
documented contracts rather than asking shared components to encode missed-bin
rules.

## Public module boundary and entry integration

The host imports `ResidentSupportModule` from the exact
`@civicnest/resident-support` entry alias, currently resolved to
`services/resident-support/index.tsx`. Keep the outward surface limited to
that module and only host-facing presentation props genuinely required by its
parent, such as a heading level. Form values, validation types, fixtures,
adapter functions, and internal workflow state remain private to
`services/resident-support/`. Do not add a public service API for selecting
synthetic outcomes; keep simulation controls in the local demonstration and
test seam.

The current `ResidentSupportModule` also accepts injectable topic/report
callbacks. Treat these as existing local test seams, not as a stable external
release contract: the report callback's outcome type is private, and a host
should not take ownership of the service adapter. Before declaring a standalone
module API, internalize that injection or deliberately export and document a
service-neutral adapter contract. The target host-facing prop surface is
limited to presentation composition such as `headingLevel`.

The existing application is a single Vite host with in-page navigation, not a
route-based application. Integrate the journey as a labelled missed-bin
section within the Resident Support module and give it a stable anchor such as
`#missed-bin-report`. The host's existing navigation and the module's own
section navigation can link to that anchor. A reviewer can open the same
journey with `/#missed-bin-report`; no router dependency or module-owned
history management is proposed. If the application later adopts path-based
routes, route ownership stays with the host and the host renders the same
public module entry.

The screen sequence is:

1. The shared application shell, skip link, and navigation remain available.
2. The Resident Support module introduces the fictional report and its
   synthetic-only notice.
3. The labelled form gathers the fictional collection location, date,
   category/context, and optional details. The module owns all field
   validation and the accessible summary.
4. A valid submission announces progress, then shows either a synthetic
   confirmation or a safe failure with only the recovery action allowed by
   the request contract.
5. A rendering exception is contained at the host's per-module boundary and
   shown as a safe fallback; the other service sections remain rendered.

## Ownership and dependencies

| Concern                                                               | Owner / location                                                             | Boundary                                                                                     |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Page composition, report copy, field rules, local state orchestration | Resident Support service owner; `services/resident-support/`                 | Private implementation; no missed-bin rules in shared packages                               |
| Synthetic values and request scenarios                                | Resident Support service owner; `services/resident-support/demo-fixtures.ts` | Fixed fictional values only; no clock, randomness, network, or real resident data            |
| Request lifecycle types and legal transitions                         | Shared platform contract owner; `@civicnest/utils`                           | Service-neutral contract imported through the package root                                   |
| Accessible controls and feedback                                      | Shared UI owner; `@civicnest/ui`                                             | Use documented package-root exports; UI stays unaware of report categories or business rules |
| Semantic visual roles                                                 | Shared design-token owner; `@civicnest/design-tokens`                        | Consume semantic tokens through the package root                                             |
| Host navigation and per-module containment                            | Application host owner; `src/app/`                                           | Composes each module independently; does not own service form rules                          |
| Permits and facility-access journeys                                  | Their respective service owners                                              | No imports, fixture reuse, or release dependency from Resident Support                       |

`React` and `react-dom` are host runtime dependencies in the current workspace.
The module must not import files from another service, shared-package
implementation paths, or computed module paths. It may import its own private
fixtures by owner-local relative path.

## Synthetic request adapter

The Sprint 2 implementation should use a private, deterministic adapter owned
by Resident Support. It accepts a typed, validated report and an explicit
synthetic outcome selected by the local demonstration or supplied by a test.
It returns a typed result that the module converts into service-neutral
`RequestStateEvent` values from `@civicnest/utils`. The shared
`transitionRequestState` function remains the source of legal state changes;
the module owns when to validate, submit, retry, and display each result.

The adapter never calls a network endpoint, stores a report, or implies a real
service response. Fixed synthetic correlation, idempotency, and confirmation
values come from the service fixture set. A future real transport is a
separate design and security review; it must not be smuggled into this local
adapter or inferred from a demo success state.

The current report form still uses a component-local `empty | submitting |
success | failure` status union. The state table below describes the Sprint 2
target: implementation must move that report flow onto `RequestState` and
`transitionRequestState` (or explicitly document a compatibility-preserving
adapter around them) before claiming it follows the shared lifecycle contract.

## State and recovery mapping

| Resident Support action / result            | Shared request state                                         | Presentation contract                                                                                        |
| ------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Initial, untouched form                     | `initial`                                                    | Empty form with visible labels and instructions                                                              |
| First edit or continued draft edit          | `draft`                                                      | Preserve the user's current values                                                                           |
| Invalid location/date/details               | `invalid`                                                    | Field-level errors and `FormErrorSummary`; focus the summary on invalid submit                               |
| Valid submit                                | `submitting`                                                 | Set form busy state, prevent duplicate activation, and announce `LoadingIndicator`                           |
| First synthetic success                     | `success`                                                    | Clear all form values; keep a visible `StatusMessage` with fictional confirmation and a start-another action |
| Retryable synthetic unavailable result      | `failure` with `service-unavailable` and `retry-same-action` | Retain submitted values; show announced `FailureFeedback` with a retry control and safe resident message     |
| Retry of the same submitted values succeeds | `recovered`                                                  | Clear all form values; focus and announce success feedback with recovery and fictional reference             |
| Uncertain or non-retryable result           | `failure` with `contact-service`                             | Retain values; explain not to resubmit blindly and give safe contact guidance without a retry control        |

Retain the complete fictional report after validation errors and request
failures: location, collection date, report category, collection context, and
optional details (including its empty value). A retry replays the same
submitted values once; it is not a new submission and must use the same
synthetic identity. Do not silently clear or modify the report on failure.
For an uncertain/non-retryable failure, preserve values for reference but do
not offer editing or blind resubmission under the current lifecycle contract.
Any edit-after-failure flow requires a proposed and tested service-neutral
transition first.

On either success or recovered success, clear every report field, including
the optional details, after capturing the fictional confirmation reference.
Keep the confirmation and its reference visible independently of the cleared
form. Provide an explicit “Start another example report” action; activating it
uses the contract's `reset` event from `success` or `recovered`, removes the
old confirmation, and leaves a new blank `initial` form. Move focus to the
new form's heading (or first required field if the heading is not focusable)
and expose the new blank form as the next task. Never clear the confirmation
merely because the form was cleared.

Invalid submission focuses the named error summary; its field links move
focus to the corresponding control. During submission, announce progress and
prevent duplicate activation. On a normal failure, expose the feedback as an
alert/live announcement. On failure, focus the named, focusable failure-feedback
region; keyboard users can continue to the retry action when it is permitted.
This keeps focus on an available destination as the submit action is removed.
The failure copy identifies the problem and next step. A retryable failure
offers one clearly labelled retry of the unchanged values and says that the
entered example is retained. If the retry is exhausted or the outcome cannot
be retried, remove the retry action, focus a named, focusable failure-feedback
region, and announce the reason and safe next step. This avoids leaving focus
on a control that no longer exists. An uncertain/non-retryable failure says
not to submit again and explains that completion could not be confirmed.
An exhausted service-unavailable retry instead says the service remains
unavailable, that the allowed retry has been used, and to contact the service
team; do not describe this known failure as uncertain. Both paths offer only
safe service-team guidance; do not invent a real phone number, address, or
contact link.

When retry succeeds, the retry control disappears. Move focus to a named,
focusable result region containing a success status, the fictional reference,
and explicit recovery wording so keyboard and screen-reader users receive the
result. On first-attempt success, likewise focus the named result region after
the form clears. The status is also exposed through its shared status/live
region semantics. The start-another action is available after the confirmation
and follows it in keyboard order. These focus destinations are separate from
the host error boundary fallback, which is only for unexpected rendering
exceptions.

## Error containment and failure isolation

Expected outcomes are handled by the form workflow: validation errors,
service-unavailable results, and uncertain results are ordinary request
states, not rendering exceptions. They use the shared field and feedback
components and retain the form's resident-safe recovery guidance.

`ResidentSupportModule` is wrapped at its host composition point by the
host-owned per-module React error boundary in
`src/app/ServiceModuleBoundary.tsx`. Its fallback says the missed-bin
demonstration cannot be displayed, avoids exception details and form values,
and links back to available services. The boundary catches render/lifecycle
errors from its descendants; it does not catch event-handler or asynchronous
adapter failures, which remain explicitly handled by the service workflow.
Do not add missed-bin rules or a service-specific fallback to `@civicnest/ui`.
No production telemetry is implemented: local test/development diagnostics
are not a claim of remote reporting or monitoring.

The boundary must wrap Resident Support separately from Permits and Community
Services. A Resident Support render failure must leave the shared shell and
the other service modules available. If the host's own shell fails, this
module-level boundary cannot recover the host.

## Version visibility and release independence

The local demo currently reports shared packages and service modules as
**Unversioned workspace source**. Keep that honest display; do not invent a
semantic version or imply that an isolated bundle has been published. A
reviewer may identify the exact source revision from Git. If actual package
versions are introduced later, display the version associated with the
resolved module build rather than a hard-coded demonstration label.

The repository supports service-scoped preparation with
`pnpm service:prepare resident-support`, which type-checks the selected
service dependency graph, runs its owned tests, and produces an ignored local
candidate bundle. It does not publish, deploy, roll back a live service, or
provide runtime federation. The production web application remains a single
host build. Therefore, independence in this task means separate source
ownership, import boundaries, tests, and candidate preparation—not independent
production rollout.

For a Resident Support regression, inspect the task diff and source revision,
then run the isolated Resident Support preparation and its focused tests. Revert
or stop adopting only the defective Resident Support change at the next source
integration point; permits and facility-access source and interfaces need not
change. Run the boundary, type, focused tests, and aggregate quality checks
before accepting the replacement. Without package publication or deployment
infrastructure, do not claim a live rollback occurred.

## Trade-offs and verification before implementation

| Choice                                                         | Benefit                                                                                                                              | Cost                                                                                                                                          |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Fully isolated application/module                              | Strong runtime and release isolation                                                                                                 | Duplicates navigation, page shell, tokens, and accessibility behavior; requires routing and independent deployment machinery not present here |
| Shared application shell with module boundaries (**selected**) | Consistent navigation/tokens and existing host integration; modules retain service-owned flows and can be prepared/tested separately | Host still builds all services together; isolation is source/build-candidate-level, not a separate live deployment                            |

## Sprint 2 implementation trade-off

The missed-bin journey keeps its local form values, validation, and lifecycle
state in `services/resident-support/MissedBinReport.tsx`. The parent
`ResidentSupportModule` owns topic search only; its static support-topics
section is memoized. Report edits therefore update the report component
without rendering the unrelated topic content. This adds a module boundary
compared with a static content card, but avoids a service runtime dependency,
new route, browser persistence, or network adapter. The module imports only
the shared UI, utility, and fixture entry points documented above.

Measure this module in the next task by comparing the Resident Support
candidate bundle against the recorded baseline below, and by recording the
`pnpm service:prepare resident-support` output size and focused test time. Use
the current single-host build as a separate baseline and preserve the existing
budget approach; do not infer a production deployment cost from a workspace
candidate bundle.

The local synthetic adapter immediately resolves or rejects from the explicit
selected outcome. It makes no network request and uses no random outcome.
Pending feedback is tested with injected deferred promises rather than a
demonstration timer.

### Follow-up browser verification

#### Sprint 1 adapter and fixture traceability

The Month 4 handoff and Month 5 Sprint 1 decision define the approved
submission seam as an outcome-only local callback: it resolves or rejects
from the selected synthetic response mode, never sends or persists a report,
and does not use a live endpoint. `ResidentSupportModule` supplies
`submitSyntheticExample` as the default `onSubmitReport`; `MissedBinReport`
receives that callback and invokes it for the selected success/failure mode.
The uncertain demonstration mode still sends only the failure outcome, while
the shared request-state contract determines its non-retryable presentation.
The local implementation immediately resolves/rejects as approved; tests use
controlled promises to observe the pending state without adding a timer.

The request correlation/idempotency values and fictional confirmation
reference are now sourced from `demo-fixtures.ts` and shared by the rendered
journey and the request-state fixtures. The report callback and outcome type
remain private demonstration/test seams, not a host submission API.

Verified on 2026-12-02 in the integrated Chromium browser with fictional
values. At both the narrow 320 px viewport and wide 1280 px viewport, the
complete sequence—invalid input, correction, submitting, confirmation,
retryable failure, retry, and recovered confirmation—remained inside the
viewport. Document scroll widths were 305 px at 320 px and 1265 px at 1280
px; no report controls extended beyond either viewport. The long fictional
category labels and validation messages remained readable. All report fields
and actions expose accessible names; required controls report their required
state, and invalid controls expose their associated validation descriptions.
The pending, success, and failure messages were available as status/alert
text. The uncertain-outcome path also announced its safe next step and exposed
no retry action at either width.

Keyboard traversal showed a 3 px solid focus outline on the text/date inputs,
the radio choices, the optional-details area, response-mode selector, submit
button, and retry action at both viewports. Error-summary focus and its field
links worked; submission progress and the accessible success/failure
announcements were present. The failure sequence was submitted and retried
with the keyboard. The result/failure region and reset heading are also
programmatic focus destinations, so a report-scoped 3 px token focus outline
is applied to them for both keyboard and pointer-triggered submissions.
Pointer-triggered success and retryable-failure submissions confirmed the
result and failure focus outlines at 320 px as well.

### Bundle and test measurement

After extracting the local form state, `pnpm service:prepare resident-support`
passed type-checking and all 3 owned tests. Vitest reported 6.09 s in tests
(12.08 s total runner duration). The candidate output measured:

| Candidate asset        |     Size |    Gzip |
| ---------------------- | -------: | ------: |
| `resident-support.js`  | 36.31 kB | 8.49 kB |
| `resident-support.css` | 10.02 kB | 2.36 kB |

The previous monolithic candidate measured 37.77 kB JS (8.34 kB gzip), so
extraction reduced raw JavaScript by 1.46 kB while increasing gzip output by
0.15 kB. For reference, the full host build measured 263.64 kB JavaScript
(80.22 kB gzip) and 10.02 kB CSS (2.36 kB gzip). Pending-state verification
uses test-controlled deferred promises, so the local adapter adds no artificial
delay, bundle dependency, or network activity.

Before calling the journey implementation complete:

1. Keep all shared imports on the three approved package roots and verify
   `pnpm boundaries`; do not add a dependency on another service.
2. Test the request mapping through visible roles, labels, validation summary,
   progress, success, failure, and recovery; include a controlled render-error
   case proving that other service modules remain present.
3. Exercise keyboard navigation, error-summary focus, focus-stable failure
   announcements, retry activation, exhausted-retry focus recovery, focus to
   the recovery/success result, value clearing with confirmation retention,
   fresh-form focus after the start-another action, the anchor entry, and the
   fallback manually in a browser. Test narrow and wide layouts without
   horizontal overflow.
4. Run `pnpm typecheck`, `pnpm boundaries`, focused Resident Support tests,
   `pnpm service:prepare resident-support`, and `pnpm check`.
5. Confirm the local release labels remain truthful and that only synthetic
   data is visible in the demo and candidate artifacts.

This document records the design boundary only. It does not claim that a
path-based router, module error boundary, real transport, independent package
release, deployment, or production rollback has been implemented.
