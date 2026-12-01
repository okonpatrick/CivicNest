# Month 4 form contracts: engineer handoff

## What this workspace demonstrates

The local Vite application composes three independent service examples:

- **Resident support:** fictional missed-bin report, alongside the existing
  fictional topic-search workflow.
- **Permits:** fictional permit appointment request.
- **Community services:** fictional facility-access request.

Each service owns its domain copy, values, validation, and submission state.
They consume the shared controls and feedback exports from `@civicnest/ui` and
the shared semantic/focus tokens. Submission callbacks accept synthetic
outcomes only; the default local callback immediately resolves or rejects
according to an explicit response-mode choice. It uses no timer or network.
The tests hold pending submissions with deferred promises and release them
explicitly, so progress-state checks do not depend on elapsed time. No form is
sent or persisted. Keep test and reviewer inputs fictional.

## Public component contract

The consumer-facing component props and behavior are documented in the
[shared form and validation contract](./form-contract-guide.md) and
[public contract policy](./public-contracts.md). The root UI entry point
exports:

| API                                                         | Supported responsibility                                                                                                                                             |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TextInput`, `TextArea`, `Select`, `Checkbox`               | Native controls with visible labels, optional instructions/errors, required semantics and forwarded native attributes.                                               |
| `CheckboxGroup`, `RadioGroup`                               | Native choices grouped by a labelled `fieldset`/`legend`; controlled or uncontrolled values.                                                                         |
| `FormField`                                                 | Layout wrapper; owns no values or validation.                                                                                                                        |
| `FormErrorSummary`                                          | Empty list renders nothing; otherwise named, focusable section with field links. For choice groups, link to the group ID and focus goes to the first enabled option. |
| `ActionButton`                                              | Native button; `busy` sets `aria-busy` and disables repeat activation.                                                                                               |
| `LoadingIndicator`, `StatusMessage`, `FailureFeedback`      | Shared progress, success/neutral status, and alert with consumer-owned recovery action.                                                                              |
| `SiteNavigation`, `ContentRegion`, `Heading`, `ServiceCard` | Shared labelled navigation, page structure, and service-card semantics.                                                                                              |

Fields derive `aria-invalid` from their `error` prop and merge caller
`aria-describedby` with generated instruction/error references. Keep visible
labels (never placeholders alone), concise instructions, and field-level
messages. Summary items carry `{ fieldId, label, message }`; focus the summary
after invalid submission, then focus the control when its link is activated.
Use `aria-busy` on the form during submission, prevent duplicate submissions,
announce progress and outcome, preserve recoverable user input, and provide a
safe retry or edit path on failure. Business rules and request policy stay in
the service module.

Native controls preserve Tab/Shift+Tab order, Enter/Space activation, select
keyboard behavior, and browser semantics. Keep focus visibly outlined through
the shared token styles; do not remove native keyboard operation. Error and
success are communicated in text, not color alone. Validate with a screen
reader because automated accessible-name and role checks do not prove
announcement quality across assistive-technology/browser combinations.

## Compatibility, responsive use, and limits

An exported name, prop meaning, native element behavior, accessible
relationships, and summary focus behavior are public compatibility
responsibilities. Additive optional props are preferred. Before changing or
removing a contract, check all consumers and consumer fixtures, update the
contract guide, add tests, and coordinate adoption. Service modules must not
depend on private CSS selectors, generated ID formats, token custom-property
names, or DOM nesting beyond the documented semantic behavior.

The demo shares responsive spacing and token values. Verify both a narrow
mobile viewport (320 CSS px minimum; no horizontal page scrolling) and a
desktop viewport (at least 1280 CSS px): service cards should wrap, labels and
long error copy must wrap without clipping, and controls remain usable at
100% and 200% zoom. This repository does not include automated visual
regression or cross-browser accessibility tooling. Browser, zoom, touch-target,
screen-reader, and high-contrast checks remain manual.

Known limitations: package/module labels are “Unversioned workspace source”;
there is no package publishing, registry, independent deployment, production
telemetry, persistence, real service integration, or automated rollback.
Synthetic success/failure callbacks model visible UI states, not actual
service availability. Date validation, required fields, and length limits in
these examples are demonstration rules and are not municipal policy.

## Service-scoped release preparation

The workspace cannot publish or deploy an independently versioned service
package. It can, however, prepare and verify an isolated release-candidate
bundle for one service without compiling or testing the other service
journeys. From the repository root:

```powershell
pnpm contracts
pnpm service:prepare resident-support
pnpm service:prepare permits
pnpm service:prepare community-services
```

`pnpm contracts` verifies the documented shared package exports, consumer
entry-point rules, consumer fixture types, and token contract before adoption.
For each selected service, `service:prepare` then type-checks only that
service's TypeScript dependency graph, runs its service-owned tests, and
builds an ES module plus its shared stylesheet into
`build/service-previews/<service>/`. The bundle resolves shared UI, token, and
utility imports from their approved workspace roots and leaves React as a
host peer dependency. Output is ignored build evidence, not a published
package. No unrelated service module is imported into or bundled with the
selected artifact.

The procedure was exercised separately for all three service names on this
branch after `pnpm contracts` passed:

| Command                                   | Selected tests | Prepared output                                                              |
| ----------------------------------------- | -------------: | ---------------------------------------------------------------------------- |
| `pnpm service:prepare resident-support`   |       3 passed | `build/service-previews/resident-support/resident-support.js` and `.css`     |
| `pnpm service:prepare permits`            |       2 passed | `build/service-previews/permits/permits.js` and `.css`                       |
| `pnpm service:prepare community-services` |       2 passed | `build/service-previews/community-services/community-services.js` and `.css` |

Each command independently reported a successful service-dependency
type-check and built 9 modules for only its selected journey. The separate
output directories and entry graphs demonstrate that changing or preparing
one service does not require the other service journeys to be rebuilt or
released with it. The form tests assert the visible success status text both
after initial submission and after retry recovery; removing that text makes
the corresponding test fail.

The services' independent preparation does not imply they have independent
semantic versions, package manifests, registries, release promotion, or
deployment support. A production release still requires a future package
metadata/compatibility policy and publishing/deployment system.

## Reproducible verification

From a clean checkout at the repository root, use Node.js and the pnpm version
in `package.json`:

```powershell
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm boundaries
pnpm contracts
pnpm test
pnpm format:check
pnpm build
```

Each command should exit 0. `pnpm contracts` checks public exports,
consumer-fixture type compatibility, and token contracts. `pnpm test` runs
Vitest/Testing Library, including the user-observable form states. `pnpm
build` type-checks and produces the Vite production bundle. The aggregate
`pnpm check` runs these project gates together. If formatting fails, run
`pnpm exec prettier --write` only on the changed files, then rerun
`pnpm format:check` and the relevant gates. Do not treat successful local
commands as evidence of CI, publishing, or deployment.

### Manual accessibility procedure

1. Start `pnpm dev` and open the local Vite URL. Confirm the page identifies
   the examples as synthetic and does not request personal data.
2. With keyboard only, use the skip link, navigate service links, then Tab
   through each form. Verify a visible focus indicator and logical order.
3. Submit each form empty. Confirm focus moves to its summary; activate an
   error link and confirm focus reaches the named field. Check the inline
   error is announced/associated and the field is marked invalid.
4. Enter a partial or malformed date. Correct it and ensure stale error
   feedback clears without an unexpected focus jump.
5. Choose the failed synthetic response. Observe the failure alert, enabled
   retry, and successful recovery. Choose success and repeat. Pending
   progress is reproduced deterministically by the deferred-promise service
   tests below, not by waiting for a demo timer.
6. Repeat with a screen reader (NVDA/Firefox or NVDA/Chrome where available):
   inspect landmarks, labels, instructions, summary links, progress, alert,
   and success announcements. Also check 320 px, desktop width, and 200% zoom.

### Portfolio reviewer sequence

1. Run `pnpm install --frozen-lockfile` and `pnpm dev`; use “Browse available
   services” and the section navigation.
2. Inspect the “Shared token and release reference” for the shared UI, token,
   and three service-module labels. “Unversioned workspace source” is the
   honest local version status; no real release version is inferred.
3. For each journey, submit empty, make one partial/invalid attempt, correct
   values using the on-screen instructions, then choose both synthetic
   response modes. Keep examples conspicuously fictional: e.g.
   “UNIT 0 / IMAGINARY BLOCK”, “2026-04-15”, and “Fictional group meeting”.
   Observe success, failure, summary focus, and retry behavior.
4. In community resources, separately activate retry and empty-results
   controls to inspect shared navigation and feedback.
5. Resize to mobile and desktop widths and run the automated verification
   commands above. All interaction is client-side demonstration data.
6. To observe each pending submission without a timer, run
   `pnpm exec vitest run services/resident-support/index.test.tsx services/permits/index.test.tsx services/community-services/form.test.tsx`.
   The tests hold each request with a deferred promise, assert the visible
   progress state, then explicitly release it.

## Component regression and recovery runbook

This is a repository-level recovery procedure, not a production incident
dashboard. No production telemetry or deployment capability is implemented.

1. **Identify scope:** read the workspace package/version labels, branch and
   commit; inspect `package.json`, the lockfile, workspace aliases in
   `tsconfig.json`, and the imports in the affected service. The current
   aliases point directly at workspace source, so labels explicitly say
   “Unversioned workspace source.” In a future package-based consumer, record
   the exact installed shared package version and service module version
   from its lockfile/build manifest; if absent, record “unknown,” never guess.
2. **Reproduce safely:** use the named synthetic workflow and fixed fictional
   values in this guide. Record browser/runtime version, viewport, command,
   expected versus observed accessible behavior, and whether the same steps
   fail for another consumer. Never attach real form values, addresses,
   resident identifiers, request bodies, credentials, or environment files.
3. **Assess blast radius:** search imports/consumer fixtures and contract
   tests for the changed public API; identify all three service consumers,
   other affected consumers, shared token dependencies, and whether the
   issue is shared-component behavior or service-specific validation. Run
   focused tests for the shared UI and every affected module before broader
   checks.
4. **Restore compatibility:** in a future registry consumer, pin the last
   known-compatible shared package version and lockfile, after confirming its
   host/API range. For this workspace, revert only the offending shared
   contract change or restore the affected consumer adoption to the known
   compatible revision; do not change unrelated consumers or use a blanket
   downgrade. This repository has no published package history, registry, or
   deployment system, so no registry rollback is claimed here. The
   `service:prepare` command creates a local isolated candidate only; it is
   not a release or rollback operation.
5. **Verify:** rerun `pnpm typecheck`, `pnpm lint`, `pnpm boundaries`,
   `pnpm contracts`, `pnpm test`, `pnpm format:check`, and `pnpm build`.
   Also run `pnpm service:prepare <affected-service>` for the isolated
   type-check, tests, and bundle. Repeat keyboard/screen-reader and
   narrow/wide viewport checks for the affected interactions. Compare
   unrelated service journeys to confirm the blast radius is contained.
6. **Escalate with sanitized evidence:** send the component owner and the
   affected service owner the package/source revision (or “unknown”),
   service/module, exact synthetic reproduction steps, expected/observed
   behavior, failing command/test names, sanitized stack fingerprint, and
   completed recovery checks. Remove personal data and secrets; do not send
   `.env` files, screenshots containing real data, request payloads, or
   credentials. The component owner decides shared-contract remediation; the
   service owner owns service-specific workflow decisions.
