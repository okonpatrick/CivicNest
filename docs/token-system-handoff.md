# CivicNest token-system handoff

For the next Frontend Platform engineer and independently owned service teams.
This guide describes the checked-in source and local synthetic demo, not a
production release.

## Status and release notes

The host app is version `0.1.0` in the root `package.json`. The shared design
token package and the three service modules have **no independent package
versions, manifests, registry artifacts, or deployment pipeline**. The demo
labels them “Unversioned workspace source” rather than inventing package
versions. Verify the exact checked-out source with `git rev-parse HEAD`.

The focus-ring work was staged in source:

1. [`bdb2c2c`](https://github.com/okonpatrick/CivicNest/commit/bdb2c2cdd622d11d0698fb617ce2fb73fa888abd)
   added `civicNestFocusRingTokens` as an opt-in export, preserving the old
   taxonomy interface and path union.
2. [`caa44ab`](https://github.com/okonpatrick/CivicNest/commit/caa44ab1188cd0bd52427f883add4f42b23c46a1)
   deprecated the old focus color and migrated Permits and Community Services;
   Resident Support remains on the original contract.

These are source revisions, not registry releases. The package version
sequence `0.2.0` replacement-only then `0.3.0` deprecation is proposed metadata
only. Before an actual release, complete the
[release record](./release-record-template.md), obtain package/service owner
approval, create immutable package artifacts, and record their exact resolved
versions. See the [focus migration record](./focus-ring-token-migration.md)
for contrast results, migration checks, and removal gates.

## Taxonomy and public boundaries

The Frontend Platform team owns semantic definitions and their compatibility.
Consumers import only from supported package roots; do not import package
implementation files or service-owned code from shared packages.

- [`design-token-taxonomy.md`](./design-token-taxonomy.md) defines semantic
  color, typography, spacing, sizing, responsive, focus, and interaction
  families, owners, usage boundaries, and the WCAG intent.
- [`public-contracts.md`](./public-contracts.md) lists all supported exports,
  compatibility classifications, and token evolution rules.
- [`deprecation-and-migration.md`](./deprecation-and-migration.md) defines
  owner approvals, the minimum window (one full minor cycle and 90 days,
  whichever is longer), and major-release removal evidence.

For example, the established taxonomy remains closed and unchanged:

```ts
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";

const card = civicNestSemanticTokenTaxonomy.color.surface.card;
const focusOnLight = civicNestFocusRingTokens.colorOnLightSurface;
```

Do not add replacement paths to `CivicNestSemanticTokenPath` or required
members to `CivicNestSemanticTokenTaxonomy` as an ostensibly additive change:
an exhaustive consumer or previously valid taxonomy object could stop
compiling. Add optional capabilities through separate exports and typecheck a
consumer fixture against the old contract.

## Accessibility and responsive strategy

- Normal text targets 4.5:1 contrast; control boundaries and focus indicators
  target 3:1 against adjacent colors. The surface-specific focus tokens are
  `#005fcc` for light surfaces and `#ffffff` for dark surfaces. The legacy
  `focus.ring.color` stays `#183229`, width `3px`, offset `3px` throughout its
  migration window; do not reinterpret it.
- `.service-card :focus-visible` uses the shared solid outline; the forced
  colors rule uses `CanvasText`. Keep native keyboard operation, names,
  descriptions, semantic headings, alerts, and statuses independent of the
  chosen color.
- The page uses a content max-width and responsive grid. Compact/wide spacing
  changes at 40rem; three service columns begin at 64rem. Card minimum width
  and responsive insets come from the taxonomy. Avoid service-local copies of
  shared breakpoints.
- Automated checks cover token contrast, keyboard focus, semantics, statuses,
  errors, and layout bounds. Browser inspection remains necessary for actual
  rendering, zoom, and forced-colors behavior.

## Reproduce the portfolio demo

From a clean checkout with Node.js 20.19+ or 22.12+ and pnpm 10.17.1:

```powershell
pnpm install --frozen-lockfile
Copy-Item .env.example .env.local
pnpm dev
```

Open the printed local URL. The example configuration contains only the
synthetic public display name; `VITE_*` values are browser-visible and must
never contain secrets or real resident data. The demo is the root page, not a
production route.

1. Inspect the “Shared token and release reference” for shared canvas/card,
   focus, error, and success samples. Check that the release list explicitly
   identifies all four token/service modules as unversioned workspace source.
2. Compare the three service cards: Resident Support shows synthetic guidance
   and a validation form, Permits shows loading plus a non-reservation note,
   and Community Services starts with a synthetic error and retry.
3. Use Tab to move through the input and action controls. Confirm the focus
   ring is visible; Permits and Community Services use the blue replacement,
   while Resident Support demonstrates the unchanged legacy value.
4. Press Enter on “Show sample appointment options” and “Retry sample
   request”; inspect the status update. Submit the Resident Support form
   empty to inspect its associated validation alert. No request is sent.
5. Resize across the 40rem and 64rem breakpoints, then test browser zoom and
   forced-colors mode. Check that labels wrap, cards remain usable, and focus
   is not clipped.

All fixture content is synthetic. The demo has no production endpoint,
deployment, telemetry, independent module selection, or live package-version
resolution.

### Fixture evidence

The following are the exact fixtures rendered by the three service modules;
the links expose their full checked-in contents. Each fixture is authored
example text, not a copied service record:

| Service            | Fixture and rendered examples                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resident Support   | [`demo-fixtures.ts`](../services/resident-support/demo-fixtures.ts): “General guidance,” sample guidance text, and generic topics including a fictional service request.                                            |
| Permits            | [`demo-fixtures.ts`](../services/permits/demo-fixtures.ts): “Loading sample appointment options,” fictional weekday appointment-window labels, and details stating that no appointment is reserved or request sent. |
| Community Services | [`demo-fixtures.ts`](../services/community-services/demo-fixtures.ts): a synthetic sample-failure message, then fictional learning and shared-space examples explicitly described as non-real listings.             |

The modules import and render these fixtures directly:
[Resident Support](../services/resident-support/index.tsx),
[Permits](../services/permits/index.tsx), and
[Community Services](../services/community-services/index.tsx). Their actual
initial and success states were inspected in the local walkthrough below.

### Observed local walkthrough

On 2026-11-29, Chromium showed all three service cards and the expected
unversioned package/module labels at source revision
`21b8f0c494b1eac42e256c3cbc9832995c0bd53d`. At CSS viewport widths 320, 640,
1024, and 1280px, the service grid displayed 1, 2, 3, and 3 columns
respectively, with no horizontal overflow. Tab reached the Resident Support
input, Resident Support action, Permits action, and Community Services action
with `:focus-visible`; the legacy controls rendered `rgb(24, 50, 41) solid 3px`
(`#183229`), and migrated controls rendered `rgb(0, 95, 204) solid 3px`
(`#005fcc`). Enter changed Permits from loading to its two fictional options
and Community Services from error to its two fictional services. Enter on the
empty Resident Support input displayed its associated validation alert and
`aria-invalid=true`. These are local browser observations, not screenshots,
visual-regression automation, production evidence, or OS-level accessibility
certification.

## Verification commands

Run from the repository root:

| Command                                                                                                                                                                                              | Purpose                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm contracts`                                                                                                                                                                                     | Verify documented package exports, consumer fixtures (including old exhaustive path/type consumers), and focused token behavior. |
| `pnpm exec vitest run src/design-token-contract.test.tsx src/workspace.test.tsx services/permits/index.test.tsx services/community-services/index.test.tsx services/resident-support/index.test.tsx` | Focused token, keyboard, service status/error, and legacy compatibility tests.                                                   |
| `pnpm check`                                                                                                                                                                                         | Full release gate: lint, boundaries, contracts, all tests, formatting, strict typecheck, and production build.                   |
| `pnpm dev`                                                                                                                                                                                           | Run the synthetic portfolio demo for browser verification.                                                                       |

Never record a check as passing unless it was executed at the source revision
being reviewed. Add browser observations and the revision to the release
record; do not treat jsdom tests as proof of browser paint.

## Release, diagnosis, and recovery

1. Propose a narrowly scoped token change and classify its highest impact
   against [public contract rules](./public-contracts.md). Preserve names and
   meanings; introduce a replacement before deprecation.
2. Record affected consumers, values, contrast, version plan, ownership,
   release sequence, migration window, verification, rollback, and approvals
   using the [release record template](./release-record-template.md).
3. Run `pnpm contracts`, focused consumer tests, then `pnpm check`. Have
   affected service owners review their independently understandable
   migrations and accessibility reviewers inspect visual changes.
4. Since current packages are workspace aliases, source changes build with the
   host; there is no independently resolved artifact to publish or downgrade.
   If package publishing is later introduced, pin and test exact immutable
   versions and ranges before adoption. Never imply version compatibility
   without a resolved-artifact check.

| Failure                            | Diagnose                                                                                                                                                                                   | Safe recovery; preserve unrelated services                                                                                                                                                                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Token contract/type failure        | Run `pnpm contracts`; inspect the first path/shape mismatch and old-consumer fixture.                                                                                                      | Restore the previous public type/value shape or redesign as a separate optional export. Do not remove old paths or broaden closed unions to silence the check. Run contracts and full checks before retrying.                                                                                                     |
| Visual or accessibility regression | Reproduce by keyboard in the affected browser, inspect computed `:focus-visible` outline/color/width/offset, adjacent-surface contrast, forced-colors, zoom, semantics, and announcements. | Revert only the affected consumer's token import/override to the still-supported alias; retain markup, behavior, and states. If the shared token implementation itself is defective, restore its prior value in a focused token-package change and verify each consumer, rather than reverting unrelated modules. |
| Consumer migration fails           | Run that module's focused test and typecheck; isolate whether failure is import/type, visual, or status behavior.                                                                          | Revert only that service's migration commit/files to its last verified consumer state. Other modules may remain migrated. Keep the compatibility alias and report a sanitized failure category.                                                                                                                   |
| Version/artifact mismatch          | Compare declared range, lockfile resolution, package export/type shape, and recorded source revision. Current workspace modules should all resolve to the checked-out source.              | Stop promotion; explicitly restore the affected consumer's prior compatible package pin/artifact if publishing exists. Do not downgrade other services or silently replace shared dependencies. Re-test integration and record exact resolved versions.                                                           |

After rollback, run the focused consumer checks and `pnpm check`, then repeat
the browser keyboard/status/error inspection. Record the restored source
revision, package resolution (or “workspace source”), owner, and outstanding
risk. See [service release operations](./release-operations.md) for the
future independent-artifact model; it is not implemented in the current app.

## Readiness review

| Remaining risk and impact                                                                                                                                    | Current mitigation                                                                                                              | Accountable owner                             | Recommended next action                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Browser/OS rendering variance can change outline thickness, forced-colors treatment, or clipping.                                                            | Solid 3px outline, 3px offset, forced-colors `CanvasText`, automated keyboard tests, and recorded Chromium checks.              | Accessibility reviewer with Frontend Platform | Before a real release, verify supported browser/OS combinations, zoom, and actual high-contrast settings; attach results to the release record.                                             |
| Visual regression coverage is not screenshot/baseline testing; jsdom does not paint pixels.                                                                  | Token value/contrast assertions, component semantic tests, and a documented manual browser sequence.                            | Frontend Platform QA                          | Add reviewed visual snapshots only when a stable browser baseline and maintenance owner exist; do not make flaky snapshots the sole accessibility gate.                                     |
| Future token growth can accidentally change closed type shapes or duplicate semantic roles.                                                                  | Public export table, boundary checker, exhaustive old-path fixture, and separate opt-in focus token export.                     | Platform Contract Steward                     | Require compatibility review and old-consumer fixture updates for each proposed path; prefer semantic reuse over speculative token expansion.                                               |
| Token and service packages have no independently published versions, so current metadata cannot prove a resolved package range or deploy isolated rollbacks. | Demo labels show “Unversioned workspace source”; source revisions and proposed versions are distinguished from actual releases. | Frontend Platform release owner               | Before independent adoption, add package manifests, immutable artifacts, lockfile/range verification, and explicit release records; otherwise keep changes in the single workspace release. |
| One shared stylesheet is currently loaded by the host, so independent service visual rollback is a source-level workflow, not an isolated deployed artifact. | Migration overrides are scoped to service sections and service modules are independently tested.                                | Service owners and host owner                 | Preserve scoped styles; add artifact-level rollback only if independent deployment is implemented and host compatibility is tested.                                                         |

**Readiness decision:** Suitable for a synthetic portfolio demonstration and
source-level handoff. Not evidence of production deployment, independent
package publication, OS-level accessibility certification, or telemetry.
