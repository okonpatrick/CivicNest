# Missed-bin reporting module boundary

## Design decision

- **Status:** Sprint 2 design, to guide implementation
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

| Resident Support action / result            | Shared request state                                         | Presentation contract                                                              |
| ------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Initial, untouched form                     | `initial`                                                    | Empty form with visible labels and instructions                                    |
| First edit or continued draft edit          | `draft`                                                      | Preserve the user's current values                                                 |
| Invalid location/date/details               | `invalid`                                                    | Field-level errors and `FormErrorSummary`; focus the summary on invalid submit     |
| Valid submit                                | `submitting`                                                 | Set form busy state, prevent duplicate activation, and announce `LoadingIndicator` |
| First synthetic success                     | `success`                                                    | `StatusMessage` with clearly fictional confirmation reference                      |
| Retryable synthetic unavailable result      | `failure` with `service-unavailable` and `retry-same-action` | `FailureFeedback` with a retry control and safe resident message                   |
| Retry of the same submitted values succeeds | `recovered`                                                  | Success status explains recovery and shows the fictional reference                 |
| Uncertain or non-retryable result           | `failure` with `contact-service`                             | Explain not to resubmit blindly; provide contact guidance, no retry control        |

Keep the entered form values after a validation error, retryable failure, and
retry attempt. A retry replays the same synthetic action once; it is not a new
submission and must use the same synthetic identity. Do not silently clear
the form on request failure. The current shared transition contract does not
permit editing a failed request or resetting it to `initial`; do not invent
such a transition in this module. If the implemented journey needs an
edit-after-failure or start-over action, propose and test a service-neutral
contract change first. A real outcome-uncertain state must never offer a blind
retry.

## Error containment and failure isolation

Expected outcomes are handled by the form workflow: validation errors,
service-unavailable results, and uncertain results are ordinary request
states, not rendering exceptions. They use the shared field and feedback
components and retain the form's resident-safe recovery guidance.

Wrap the `ResidentSupportModule` at its host composition point with a
host-owned per-module React error boundary, for example
`src/app/ServiceModuleBoundary.tsx`. Its fallback must say that the missed-bin
demonstration is unavailable, avoid exposing exception details or form values,
and link back to the available services. The boundary catches render/lifecycle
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

Before calling the journey implementation complete:

1. Keep all shared imports on the three approved package roots and verify
   `pnpm boundaries`; do not add a dependency on another service.
2. Test the request mapping through visible roles, labels, validation summary,
   progress, success, failure, and recovery; include a controlled render-error
   case proving that other service modules remain present.
3. Exercise keyboard navigation, error-summary focus, status announcements,
   the anchor entry, and the fallback manually in a browser. Test narrow and
   wide layouts without horizontal overflow.
4. Run `pnpm typecheck`, `pnpm boundaries`, focused Resident Support tests,
   `pnpm service:prepare resident-support`, and `pnpm check`.
5. Confirm the local release labels remain truthful and that only synthetic
   data is visible in the demo and candidate artifacts.

This document records the design boundary only. It does not claim that a
path-based router, module error boundary, real transport, independent package
release, deployment, or production rollback has been implemented.
