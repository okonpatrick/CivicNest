# Community Services facility-access module

## Decision and status

This is the version-controlled design and implementation record for the
fictional facility-access journey owned by Community Services. The module now
provides a deterministic local availability preview and request lifecycle.
Availability remains a service-owned outcome separate from `RequestState`; it
does not represent a submitted request or a real facility decision.

The module demonstrates how a resident could request access to a community
facility. It does not contact a facility, reserve access, record a real request,
or establish real facility availability.

## Ownership and module boundary

| Concern                                                                       | Owner and location                                                                                                  | Contract                                                                                                                                                                                     |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Facility-access language, fields, eligibility, validation, and local workflow | Community Services service owner; `services/community-services/`                                                    | Private service behavior; keep facility rules and wording out of shared packages.                                                                                                            |
| Synthetic request and availability examples                                   | Community Services service owner; `services/community-services/demo-fixtures.ts`                                    | Fixed fictional values only; no real facility records, resident details, clock, randomness, network, or persistence.                                                                         |
| Public module entry                                                           | `CommunityServicesModule` from `@civicnest/community-services`, resolved to `services/community-services/index.tsx` | Keep the stable host-facing API to presentation composition such as `headingLevel`. The existing `onSubmitExample` callback is a local test seam, not a supported host integration contract. |
| Host composition and route ownership                                          | Application host owner; `src/app/App.tsx`                                                                           | Keep the current single-page, in-page navigation approach; do not add a service-owned router. The host wraps this module in its own `ServiceModuleBoundary`.                                 |
| Shared lifecycle, controls, and visual roles                                  | Shared platform owners; `@civicnest/utils`, `@civicnest/ui`, and `@civicnest/design-tokens`                         | Consume only documented package-root APIs. Shared code stays service-neutral and must not encode facility eligibility, availability, or copy.                                                |
| Independent candidate preparation                                             | Community Services owner; `pnpm service:prepare community-services`                                                 | Produces a local review candidate and runs the service checks; it is not a separately deployable or live-rollback artifact.                                                                  |

The host imports the public alias already mapped in `tsconfig.json` and
`vite.config.ts`. Keep the form and its result inside a labelled Community
Services section with the stable anchor `#community-facility-access`; the
service may link to it from its own section navigation. The host owns global
navigation and module containment. No new path route or history behavior is
needed.

The form uses facility, requested date, and visit purpose. The fixture type
allows an optional access note, but the current interface does not expose it:
it is not needed for this demonstration. Do not ask for resident names,
contact details, real addresses, or identity documents.

## Dependency and fixture rules

Approved service imports are limited to public roots:

- `@civicnest/ui`: documented controls and presentation such as `ActionButton`,
  `EmptyState`, `FailureFeedback`, `FormErrorSummary`, `FormField`, `Heading`,
  `LoadingIndicator`, `ResponsiveFormGrid`, `Select`, `ServiceCard`,
  `SiteNavigation`, `StatusMessage`, `TextArea`, and `TextInput`.
- `@civicnest/design-tokens`: `civicNestSemanticTokenTaxonomy`,
  `civicNestFocusRingTokens`, and documented responsive roles.
- `@civicnest/utils`: `RequestState`, `RequestStateEvent`,
  `transitionRequestState`, and service-neutral helpers such as
  `normalizeDisplayText`.
- React is the host runtime dependency; it is not a service-specific shared
  business API.

Do not import from `services/permits/`, `services/resident-support/`, or any
private path under `packages/`. Do not reuse their fixtures, terminology,
validation, request adapters, or workflow code. Keep facility-specific types,
copy, local adapter, styles, and tests under `services/community-services/`.
The `community-services` module owns every fixture in
`services/community-services/demo-fixtures.ts`; fixtures must remain static,
fictional, and independent of real facility operations.

## Request and outcome model

Use the public `RequestState` transition contract for request lifecycle states.
Facility availability is a separate, service-owned domain decision: a known
unavailable date is not a technical service failure and must not be forced into
`RequestState.failure` or described as an uncertain result. The implemented
availability preview runs before submission. The resident selects a fictional
facility and date, then requests a sample availability check. An unavailable
result leaves the request editable and no request is submitted; changing the
facility or date is a new availability check. Only an available selection can
proceed to synthetic submission.

| State or outcome                                       | Resident-facing result and allowed next action                                                                                                                                                                                                                               | Simple verification                                                                                                                     |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Empty (`initial`)                                      | No example request or availability result is shown. Invite the resident to choose a facility and date and provide a fictional visit purpose.                                                                                                                                 | Render `facilityAccessRequestFixtures.empty`; assert its empty message and zero request history in `fixture-render.test.tsx`.           |
| Draft (`draft`)                                        | Keep entered facility, date, purpose, and optional note visible. Explain that editing does not save or submit the example. The resident may check the selected option or correct details.                                                                                    | `form.test.tsx` verifies the request callback is untouched until sample availability is available.                                      |
| Invalid (`invalid`)                                    | Show field-level messages and a focused summary with links to the invalid controls. Preserve entered values; the resident corrects the named fields and submits again.                                                                                                       | `form.test.tsx` asserts summary focus, field links, `aria-invalid`, correction, and resubmission.                                       |
| Loading (`submitting`)                                 | Announce submission in a persistent polite status region. Keep that live region outside the busy controls subtree; mark the fields and submit action busy, prevent duplicate activation, and preserve request values.                                                        | `form.test.tsx` holds the adapter pending and asserts the mounted status, busy controls, and visible loading text.                      |
| Success (`success`)                                    | Say the fictional request was received for demonstration purposes and that no facility access is booked. Show only a synthetic reference; offer a clear start-another action.                                                                                                | `form.test.tsx` verifies the named result region, synthetic-only copy, reference, and reset action.                                     |
| Recoverable failure (`failure`, `service-unavailable`) | Say the example could not be completed because the service is temporarily unavailable. Offer one retry of the same submitted values; do not ask the resident to re-enter them.                                                                                               | `form.test.tsx` verifies the same values are retried and the request recovers.                                                          |
| Unavailable access (known facility-domain result)      | Say the selected facility is not available for the selected date. Offer a different date, another facility, or the host's documented public contact route. Do not retry the same choice automatically, imply that a request was submitted, or show a confirmation reference. | `form.test.tsx` verifies the neutral message, editable choices, and no request submission for the unavailable fixture.                  |
| Recovered (`recovered`)                                | After a permitted retry or correction succeeds, say the example recovered and show that no access was booked. Offer start-another without hiding the outcome until activated.                                                                                                | `form.test.tsx` verifies recovery after correction and retry; shared transitions are covered by `packages/utils/request-state.test.ts`. |

The request fixtures cover `empty`, `draft`, `invalid`, `loading`, `success`,
`failure`, and `recovered`. The separate typed
`facilityAccessAvailabilityFixtures` contains deterministic available and
unavailable choices. Do not add a known unavailable-access outcome to the
shared `RequestState` union without a separate service-neutral contract review.

## Shared-contract assessment

`RequestState` models a request after submission begins; it has no availability
state. That is an intentional boundary, not a missing shared capability:
facility availability is checked before submission, and a known unavailable
choice means no request exists to transition. Community Services therefore
keeps availability fixtures, selection, and feedback local instead of changing
the shared union. Generic labels, controls, error summaries, feedback, focus,
and request transitions use the public `@civicnest/ui`,
`@civicnest/design-tokens`, and `@civicnest/utils` APIs.

**Shared loading-status gap and resolution:** A conditional, populated live
region may not be announced consistently by assistive technology. The
backward-compatible `LoadingIndicator` retains its documented
`aria-busy="true"` default and adds an `active` prop for keeping the status
mounted. Facility access opts out with `ariaBusy={false}` for its persistent
polite status, while marking the controls subtree and submit action busy
separately. Existing consumers retain the prior default; facility-specific
response timing stays local.

**Shared styling contract and resolution:** The service previously used
`ServiceCard`'s private `--cn-focus-ring-*` variables and duplicated the
compact `40rem` media query. It now relies on the documented `ServiceCard`
focus treatment for keyboard and programmatic focus, including forced colors,
and uses the public `ResponsiveFormGrid` for its one-to-two-column field
layout. The shared component stays single-column until the shared wide step.
The Community Services card uses the additive `ServiceCard` full-width option
so its long facility choice remains readable when the host's wide service grid
would otherwise make the card too narrow. The service keeps only its
content-specific full-row field rule. No service-facing CSS custom properties
or breakpoints are required.

## Availability detail and resident safety

There is a trade-off between explaining why a facility cannot be used and
protecting its operations. Detailed schedules, staffing, occupancy, room
turnover, access-control arrangements, security practices, or internal system
status could expose information residents do not need and operators may not
want disclosed. Use the same plain resident-facing availability message for
the fictional unavailable outcome, without a specific operational cause.

Approved example: "This facility is not available for your selected date.
Choose another date or facility." If another option does not work, direct the
resident only to a public contact route already owned and documented by the
host; do not invent a phone number, promise a response time, or expose internal
diagnostics. Technical failure, unavailable access, and uncertain completion
must remain distinguishable: only the technical temporary failure gets the
one same-request retry, and only uncertainty warns the resident not to submit
again until status is checked.

## Responsive and interaction contract

Use the shared responsive token steps rather than service-local breakpoint
values. At the default root size, the inspection ranges are narrow **320-639
CSS px**, intermediate **640-1023 CSS px**, and wide **1024 CSS px and above**;
the corresponding shared tokens are `responsive.breakpoint.compact` (`40rem`)
and `responsive.breakpoint.wide` (`64rem`).

| Concern                 | Narrow: 320-639px                                                                                                                                                                              | Intermediate: 640-1023px                                                                          | Wide: 1024px+                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Information priority    | Keep the module heading, fictional-only notice, current result or errors, labelled controls, and next action in normal reading flow. Put optional explanatory detail after the primary action. | Preserve the same content and order; use available width for a restrained two-column arrangement. | Keep the same semantic order within the shared content width; do not add operational detail just because space is available. |
| Form groups             | Stack facility, date, purpose, and optional note in one column.                                                                                                                                | Facility and date may share a row; purpose and optional note span the full form width.            | Use the same two-column grouping as intermediate unless content or zoom requires one column.                                 |
| Long content and errors | Wrap facility names, labels, instructions, and error messages; no clipping, truncation, or horizontal scrolling.                                                                               | Allow labels and summaries to wrap without shifting or hiding actions.                            | Keep the shared content cap and `min-width: 0` behavior; long text must wrap rather than widen the card.                     |
| Actions and focus       | Keep submit, retry, and change-selection actions after the content they act on; no sticky footer. Preserve visible focus and minimum 44px control height.                                      | Keep the DOM, visual, and keyboard orders identical; do not CSS-reorder fields or actions.        | Keep actions reachable in normal flow and avoid fixed or overlay controls that cover focused content.                        |

Reading and keyboard order is: host skip link and navigation; Community
Services heading and introduction; community resources; facility-access
heading and synthetic notice; facility; date; purpose; optional note; focused
error summary when present; submit or availability action; then the resulting
status and its allowed next action. Error-summary links focus the corresponding
control. On submission, focus the named failure or result region after state
change. On correction, keep focus on the edited field; after retry recovery,
focus the recovered result. Use shared visible-focus tokens, native labelled
controls, and a 44px minimum control height. Do not use placeholders as labels.

### Manual inspection conditions

Before implementation acceptance, inspect at **320, 375, 639, 640, 768, 1023,
1024, and 1280 CSS px**. Repeat representative narrow and wide checks at **200%
browser zoom**. Record browser and version, operating system, viewport, zoom,
input method, and assistive technology used; do not report an unperformed
screen-reader or browser check as passed.

At each representative width, verify no page-level horizontal overflow, that
long facility names and multi-line errors wrap, all required context remains
visible, and submit/retry/change-selection controls remain reachable without
overlap. Complete a keyboard-only pass to check tab order, summary links,
focus movement, visible focus, and status announcements. Use a screen reader
for invalid, loading, unavailable-access, temporary-failure/retry, success, and
recovered states; verify the neutral availability wording exposes no internal
details. JSDOM assertions and the current shared responsive token tests do not
measure browser geometry and cannot replace this inspection.

**2026-12-05 browser spot-check:** At 320 CSS px, the unavailable message hid
the submit action; changing to an available facility enabled the request; a
temporary failure offered one retry and recovered successfully. The invalid
summary showed two field links, and the long facility option and purpose error
remained within the form. `document.documentElement.scrollWidth` equalled
`clientWidth` at 320 CSS px (305/305 after the vertical scrollbar) and 1280 CSS
px (1265/1265).

**2026-12-06 browser and keyboard evidence:** The integrated Chromium browser
reported Chrome 150.0.7871.250 / Electron 43.8.13 on Windows (user agent
`Windows NT 10.0; Win64; x64`; exact Windows release not independently
confirmed). Browser viewport widths 320, 375, 639, 640, 768, 1023, 1024, and
1280 CSS px were inspected in the empty and invalid facility-access states.
At each width, the document `scrollWidth` equalled `clientWidth`; invalid
summary and availability action stayed within the viewport with a 16px gap.
The facility and date controls remained 44px tall and invalid fields exposed
their associated error text; multi-line purpose instructions remained
readable. The fields stayed in source order and changed from one column at
639px to two at 640px. Keyboard Tab traversal followed the source order from
page navigation through facility, date, and purpose; each focused target showed
a 3px outline. Activating the empty-availability check focused the error
summary, and Tab reached its first linked field error. The earlier 2026-12-05
spot-check recorded the long facility option and purpose error remaining
within the form.

A separate 160 CSS px narrow-width proxy (the available CSS width a 320px
viewport can yield at 200% zoom) initially exposed page overflow
(`scrollWidth` 173px versus `clientWidth` 145px). The unwrapped global welcome
heading was identified as a likely source, and `overflow-wrap: anywhere` was
added. The later 2026-12-07 CSS-width recheck measured equal `clientWidth` and
`scrollWidth` values of 145px at the 160px requested width, confirming the
proxy no longer overflowed in that run. This CSS-width proxy is distinct from
actual browser zoom; the later Edge zoom inspection is recorded below.

The browser accessibility tree exposed the facility labels, required
indicators, descriptions, invalid states, error text, status/alert roles, and
the linked error summary. Automated interaction tests cover unavailable,
loading, failure, success, and recovered outcomes. This browser-tree inspection
was not itself a screen-reader test. The later user-reported NVDA Speech Viewer
session is recorded below, but it supplied no transcript or state-specific
observations and therefore does not verify spoken feedback.

**2026-12-07 actual browser zoom follow-up:** Microsoft Edge 158.0.4370.61
(Chromium 158.0.8127.108) on Windows 11 Version 24H2 (Build 26100.9711).
Edge's own toolbar showed **Zoom: 200%**; DevTools device emulation was off.
The wide maximized view and a snapped narrow view were visually inspected on
the local demo. The wide view showed the availability action and empty-state
message; the narrow view showed the same content wrapping within the card.
No horizontal scrollbar was visible in either screenshot, and the long
availability instructions remained readable. The snapped view was about 630
CSS px wide, estimated from its 1260px content viewport at 200%; exact browser
geometry and `scrollWidth`/`clientWidth` were not measured at this zoom.
This initial visual inspection did not include keyboard focus or the full
form at 200%, and the 160 CSS px proxy had not yet been rerun at that point.
A later Edge 200% inspection checked the full form, errors, results, actions,
and keyboard focus successfully; that subsequent verification supersedes the
limited scope of this initial pass and is recorded below.

Narrator Home was targetable during this earlier follow-up, but speech could
not be heard or assessed in that session. A later screen-reader walkthrough
was reported by the user, but no speech output for the requested states was
provided; see the verification update below. The browser accessibility tree
and automated interaction tests remain distinct from that manual
assistive-technology check.

**2026-12-07 narrow-width and synthetic journey recheck:** Integrated
Chromium browser, Chrome 150.0.7871.250 / Electron 43.8.13 on Windows
(`Windows NT 10.0; Win64; x64`; exact Windows release not independently
confirmed). Browser automation used viewport resizing at normal page scale
(`visualViewport.scale` 1); this is a CSS-width reflow check, **not** an actual
200% browser-zoom check. At a requested 160 CSS px viewport, the document
`clientWidth` and `scrollWidth` were both 145px (the remaining 15px is the
vertical scrollbar); the welcome heading wrapped and no page-level horizontal
overflow was measured. Input for the state walkthrough used browser
automation with fictional values through the local adapter; keyboard Tab was
used for the focus check. The built-in Narrator launch did not produce a
running or targetable window, so speech and announcements could not be
assessed. At 320px, `clientWidth` and `scrollWidth` were both 305px during
invalid submission, unavailable/available availability, temporary failure,
retry/recovered, and success states. At 160, 320, 375, 639,
640, 768, 1023, 1024, and 1280px requested widths, the successful-result view
also had equal `clientWidth`/`scrollWidth`, and the “Start another example”
action remained within the viewport. At the 160px proxy, keyboard Tab focused
that action with a visible 3px solid focus outline; it remained within the
145px content viewport. These measurements confirm the narrow-width heading
fix and local journey reflow at the tested CSS widths, but do not establish
actual browser zoom behavior.

The invalid, unavailable, available, temporary-failure/retry/recovered, and
success outcomes above were exercised with fictional values through the local
synthetic adapter only. The unavailable state hid submission; available state
exposed it; retry recovered with the fictional reference; and success focused
the result region. Loading feedback was not separately observed in this
immediate adapter run. That limitation applies to this adapter run only; it is
not a claim that loading feedback was checked in the later screen-reader
walkthrough.

**2026-12-07 Edge 200% full-form verification:** Microsoft Edge 158.0.4370.61 /
Chromium 158.0.8127.108 on Windows 11 Version 24H2 (Build 26100.9711), with
Edge's toolbar showing **Zoom: 200%** and DevTools device emulation off. In a
later successful inspection of the local demo, the full form was checked,
including validation errors, result states, available actions, and keyboard
focus. The user reported that these elements worked at 200% zoom. This later
successful check supersedes the earlier inconclusive fresh-tab attempt below.
No exact `scrollWidth`/`clientWidth` measurements or additional geometry values
were supplied for this full-form check, so none are claimed here.

The earlier 200% attempt is retained as historical context: after reloading
the local demo in a fresh tab, the browser accessibility snapshot exposed no
application content and the page screenshot was blank. Re-entering the local
URL did not restore rendering, although a local HTTP request returned 200.
That attempt was inconclusive; the later successful full-form verification is
the current evidence.

**2026-12-07 screen-reader walkthrough:** The user reported that NVDA Speech
Viewer ran with Chrome on Windows 11 Pro at 200% browser zoom, using NVDA
2026.3.2. The transcript and per-state observations were not included in the
update, so this record cannot substantiate the announcements for invalid,
loading, unavailable, failure/retry, success, or recovered states. Automated
tests and the fact that Speech Viewer ran do not establish what it announced.

**Current-session follow-up attempt:** The local app inventory showed Chrome
on the Perezlearn workspace and no running NVDA or Speech Viewer window. The
discovered NVDA installation path could not be launched without operating
system elevation. No elevation prompt was submitted, and no screen-reader
walkthrough was performed in this attempt. Announcements and focus behavior
for the requested states remain unverified; a user-run NVDA walkthrough with
state-by-state Speech Viewer observations is still required.

**2026-12-07 user-shared zoom screenshot:** Edge's zoom popup visibly showed
**200%**, and the local demo's welcome section was rendered with the heading
wrapping across two lines. This screenshot independently confirms the zoom
setting and top-level rendering; the later full-form verification above
provides the evidence for errors, results, actions, and keyboard focus.

**2026-12-10 user-provided Chrome screenshots:** Chrome 158.0.8127.108 showed
the local facility-access route at actual **200%** browser zoom. The user
reports no horizontal scrollbar and says they used the laptop keyboard and
mouse; they describe focus as following the pointer or keyboard entry. The
facility-specific images show an invalid form with its summary visibly
focused, and unavailable access with its message visibly focused. Other images
show Resident Support, Permits, and missed-bin examples, not facility-access
outcomes. The facility form's two-column layout visibly truncated the selected
facility text at this zoom. The shared form grid was changed to stay
single-column until the shared wide breakpoint, and the Community Services
card gained an optional full-width grid contract. During the 2026-12-10
repeat inspection, Chrome 158.0.8127.108 remained at **200%** and the facility
form was rechecked in both the wide view and a resized narrow view. The long
selected facility name remained fully visible in a wrapping text line beneath
the native select, and the requested-date, purpose, result, validation, and
unavailable-result text remained in normal flow with reachable controls and no
ordinary-content horizontal scrolling observed. The narrow repeated check did
not add a horizontal scrollbar. The repeat was visual and keyboard-oriented;
it did not include NVDA/Speech Viewer spoken output.

NVDA or Speech Viewer was not available as a running, targetable app during
this repeat, and no transcript was available. Consequently, the browser
screenshots and accessibility-tree observations do not verify spoken
announcements or state-by-state screen-reader focus transitions for invalid,
loading, unavailable, failure/retry, success, or recovered states. A live
state-by-state screen-reader walkthrough remains open.

**2026-12-10 Narrator setup follow-up:** Windows Narrator and Live Captions
were available in the local app inventory. Narrator Home identified Narrator
as a screen reader and provided its start/stop shortcut, but did not expose a
version number or transcript. Live Captions opened and displayed “Ready to
show live captions in English (United Kingdom).” Captions were not activated,
and the facility journey was not exercised with Narrator; no spoken output
was captured. A request to enable Live Captions for this session could not be
confirmed, so this setup attempt does not close the screen-reader acceptance
check. Do not treat the browser accessibility tree as spoken-feedback
evidence.

**2026-12-10 approved Live Captions follow-up:** The user approved enabling
Live Captions for this verification session. Live Captions was launched again
and reached the targetable “Live Captions” window, showing “Ready to show live
captions in English (United Kingdom).” The Win+Ctrl+L-style activation attempts
did not change that ready state. The facility journey was reopened and the
browser remained at actual 200% zoom, but no Narrator or NVDA speech source
was available to produce state-by-state spoken captions. Therefore this session
does not verify the spoken announcements or focus transitions for invalid,
loading, unavailable, failure/retry, success, or recovered states. The
screen-reader walkthrough remains open.

## Release and version visibility

Continue to show `Unversioned workspace source` for Community Services and
shared packages in the local demonstration. Do not infer a semantic version
from a Git hash or imply that service preparation is publication. The module
has an independent source/test boundary and local candidate command, but the
production application is one Vite host build; there is no independent module
registry, deployment, runtime swap, or live rollback in this workspace.

## Verification

Current automated checks:

```powershell
pnpm exec vitest run services/community-services/index.test.tsx services/community-services/form.test.tsx services/community-services/demo-fixtures.test.ts services/community-services/fixture-render.test.tsx --maxWorkers=1
pnpm service:prepare community-services
pnpm boundaries
pnpm contracts
pnpm exec vitest run --maxWorkers=1
pnpm build
```

The module tests cover the request form, its seven `RequestState` fixtures, and
the separate available/unavailable fixtures. Focused form tests assert
validation, availability gating, success, temporary failure and same-request
retry, uncertainty without retry, and recovery after correction. On
2026-12-06, `pnpm check` passed: lint, dependency boundaries, public contracts,
all 81 tests, formatting, typecheck, and production build. The follow-up
browser checks above verified the eight requested default-zoom widths and
keyboard tab order. The 160px CSS-width proxy was rerun after the heading fix
with no document overflow, and the local journey was exercised at narrow
widths. The later Edge 200% verification checked the full form, errors,
results, actions, and keyboard focus successfully. The user reports that NVDA
Speech Viewer ran, but no transcript or per-state announcement observations
were supplied, so screen-reader announcement behavior remains unverified here.
The later Chrome 200% screenshot review found a truncated selected facility
label in the then two-column layout; the shared grid was changed to a single
column until the wide breakpoint, and that actual-zoom correction remains to
be visually rechecked. Exact zoom geometry measurements were not supplied and
are not claimed. All example outcomes remain synthetic and make no
municipal-service calls.
