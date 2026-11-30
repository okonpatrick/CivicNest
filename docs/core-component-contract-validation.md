# Core component contract validation

## Scope and compatibility decision

Validated the Resident Support, Permits, and Community Services modules as
independent consumers of shared UI components. Each service owns its synthetic
fixtures, wording, state, and callbacks. Service imports use the
`@civicnest/ui` public root, service-owned fixtures stay in their own service,
and dependency-boundary checks reject implementation-path and cross-service
imports.

The host owns the page shell, single `<main>` landmark, skip link, and
top-level navigation. Each service fragment composes its own `ServiceCard`,
`Heading`, named content region, labelled in-card `SiteNavigation`, native
action, and appropriate shared feedback components. This avoids nested main
landmarks while keeping each service fragment independently usable.

During integration, Permits and Community Services were overriding the focus
color on local regions even though `ServiceCard` owns the shared focus
contract. The explicit contract decision is to have `ServiceCard` provide
`civicNestFocusRingTokens.colorOnLightSurface`, then remove service-level
token overrides. No consumer workaround or deep import is needed. The
supported component props and semantic roles are unchanged; the visible focus
color now consistently follows the canonical shared token.

`consumer-fixtures/component-compatibility/index.tsx` is a representative
consumer that imports structural, navigation, action, and status components
only from `@civicnest/ui`. `pnpm contracts` type-checks its package-root
imports, and `src/component-compatibility.test.tsx` verifies rendered
landmarks, the heading and region association, keyboard reachability, and a
visible status after activation. The shared UI is not independently published
or versioned, so this is a workspace package-root compatibility check, not a
claim about an external release artifact.

## Automated coverage

| Fragment           | Initial and outcome states                                                                       | Automated contract evidence                                                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resident Support   | Synthetic guidance; invalid input alert; successful synthetic topic confirmation                 | Named service article and topic region; both navigation links target rendered sections; Tab reaches links, input, and submit action; Enter submits; alert is associated with the field; success is exposed as a status. |
| Permits            | Initial loading status; synthetic option confirmation                                            | Named article and options region; in-card navigation target resolves; Tab reaches navigation and action; Enter reveals service-owned fixture text through a status.                                                     |
| Community Services | Recoverable synthetic failure; successful sample results; empty result; return to sample results | Named article and region; in-card navigation target resolves; Tab reaches retry; Enter retries; focus returns to the stable region; alert, success status, empty heading/content, and return action are verified.       |

The host integration test verifies a single main landmark, all four labelled
navigation landmarks, heading hierarchy, and simultaneous service rendering.
The component compatibility test exercises public exports in a
consumer-shaped module. `pnpm boundaries` additionally scans service imports
for implementation-path and cross-service dependencies.

## Manual browser inspection

Inspected the local Vite application on 2026-11-30 using the integrated
Chromium browser (Windows, Code/1.144.0, Chrome/150.0.7871.250,
Electron/43.8.3). No network service, resident information, production data,
credentials, or real municipal listings were used. The examples use
fictional local state only.

| Viewport width | Observed service layout                                      | Page width / overflow                                                  | Long synthetic text                                                                                                       |
| -------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 320 px         | One service card per row; all three cards fit the viewport.  | `documentElement.scrollWidth` was 320 px. No horizontal overflow.      | Resident guidance, permit option details, and community service summaries wrapped inside their card and visible controls. |
| 768 px         | Two cards per row, with the third on the next row.           | Scroll width was 753 px, within the viewport. No horizontal overflow.  | All long content and actions remained within their cards.                                                                 |
| 1280 px        | Three cards in one row, inside the centered content maximum. | Scroll width was 1265 px, within the viewport. No horizontal overflow. | Long summaries wrapped without clipping or displacing actions.                                                            |

The shared responsive ranges are narrow (320–639 px), intermediate
(640–1023 px), and wide (1024 px and above); the inspection used one
representative width in each range.

Keyboard inspection at 320 px: Tab focused the skip link first with a visible
3 px solid outline. Enter focused the single main landmark and its visible
outline. Subsequent Tab presses reached the page action, all three in-card
navigation links, the Resident Support input and submit, Permits action, and
Community Services retry in document order; focusable items showed a 3 px
outline. Each in-card navigation destination resolved to its corresponding
rendered section or form.

State inspection at 768 px: Resident Support displayed its invalid-input alert
and then a successful confirmation after entering fictional text. Permits
changed from the loading message to sample appointment options. Community
Services displayed its failure alert, recovered to sample services, showed
the empty state, and returned to sample results. The recovery action restored
focus to the named resources region. The long success messages remained
readable at 320, 768, and 1280 px.

This manual check used browser roles, visible focus styles, rendered bounds,
and scroll-width measurements. A screen-reader announcement/timing check was
not performed; assistive technology may announce live-region updates
differently.

To reproduce from the repository root in PowerShell:

```powershell
pnpm install --frozen-lockfile
pnpm dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173`, inspect widths 320, 768, and 1280 px, and use
Tab/Enter to follow the sequence above. Exercise each sample state using its
visible controls. Then run the checks below:

```powershell
pnpm contracts
pnpm test
pnpm boundaries
```

## Integration findings and dispositions

| Finding                                                                                                                  | Disposition       | Impact and rationale                                                                                                                                                                                                                                                    | Accountable owner role       | Next action                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Permits and Community Services locally set focus-token styles on regions instead of inheriting the shared card contract. | **Remediated**    | Per-service overrides could drift and made independently composed consumers rely on a local styling workaround. `ServiceCard` now provides the canonical light-surface focus token; service overrides were removed and focus behavior is covered in shared token tests. | Shared UI package maintainer | Keep service fragments on public component props and run the focus-token contract test for future changes.                           |
| Shared UI and service modules are not independently published or versioned.                                              | **Accepted risk** | The compatibility check proves current workspace-root import, compile, render, and interaction behavior, but cannot validate consumers installing a future external artifact. There is no released package version to target today.                                     | Release engineering owner    | Before first independent publication, define package versions and add a clean-install consumer matrix against the released artifact. |
| Browser checks do not prove how every assistive-technology/browser combination times live-region announcements.          | **Accepted risk** | Automated tests and browser inspection verify visible messages and semantic roles, but announcement delivery and timing vary by assistive technology.                                                                                                                   | Accessibility QA owner       | Include screen-reader checks for loading, success, and failure recovery in the release accessibility matrix.                         |
