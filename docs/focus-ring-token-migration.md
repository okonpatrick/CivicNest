# Focus-ring token migration record

## Status and release sequence

- **Status:** The replacement-only and initial service-migration revisions
  below are historical source changes. The 2026-11-30 cross-service
  integration now has `ServiceCard` supply the canonical light-surface token
  to every service fragment. The repository has no package registry or
  publishing automation, so these changes are not represented as external
  package releases.
- **Package owner:** Frontend Platform / Platform Contract Steward.
- **Affected contract:** `@civicnest/design-tokens` package-root exports
  `civicNestSemanticTokenTaxonomy.focus.ring.color`,
  `civicNestFocusRingTokens.colorOnLightSurface`,
  `civicNestFocusRingTokens.colorOnDarkSurface`, and
  `CivicNestFocusRingTokens`. Existing `CivicNestSemanticTokenTaxonomy` and
  `CivicNestSemanticTokenPath` remain unchanged.
- **Auditable ordering:** Replacement-only source revision
  [`bdb2c2c`](https://github.com/okonpatrick/CivicNest/commit/bdb2c2cdd622d11d0698fb617ce2fb73fa888abd)
  added the new public object and type, with the old taxonomy path and shape
  intact. It passed `pnpm check` and was pushed before deprecation. Follow-up
  source revision
  [`caa44ab`](https://github.com/okonpatrick/CivicNest/commit/caa44ab1188cd0bd52427f883add4f42b23c46a1)
  adds the deprecation notice and service adoption. The previous revision
  [`4d066fc`](https://github.com/okonpatrick/CivicNest/commit/4d066fc) was an
  initial combined prototype, not a package publication; the replacement-only
  revision is the governing source release-order evidence. No package
  registry publication is claimed.
- **Compatibility classification:** Both source steps are additive minor
  changes. The replacement is an independent opt-in object rather than new
  members on the existing closed path union or required fields on the
  taxonomy interface. Deprecation changes editor/runtime warning metadata
  only; `focus.ring.color` retains the exact `#183229` value and behavior.
- **Proposed package versions (not published):** `0.2.0` replacement-only,
  followed by `0.3.0` deprecation notice and migration guidance. These are
  planning labels only because the shared package has no manifest or release
  pipeline.
- **Visual-contract change:** Migrating a light-surface consumer changes its
  focus ring from dark neutral `#183229` to blue `#005fcc`. The dark-surface
  replacement is white (`#ffffff`). Existing consumers retain the exact
  legacy value; no old token is repurposed.
- **Deprecation window:** Begins when this deprecation notice is available on
  the branch / to package consumers. Keep the legacy value supported for at
  least one full minor-release cycle and 90 calendar days, whichever is
  longer. Since no package has been published, the 90-day clock is not
  represented as elapsed.
- **Removal condition:** Removal can be proposed only in a future major
  release after the window, one completed minor review cycle, zero references
  in service/package/test/documentation source, passing consumer and
  accessibility checks, and approval from the package owner and every affected
  service owner. Any unmigrated consumer or unresolved regression blocks
  removal.

## Contract and independently owned consumers

The replacement API, available before the deprecation revision, is:

```ts
import { civicNestFocusRingTokens } from "@civicnest/design-tokens";

civicNestFocusRingTokens.colorOnLightSurface; // "#005fcc"
civicNestFocusRingTokens.colorOnDarkSurface; // "#ffffff"
```

`focus.ring.color` keeps returning `#183229`; width and offset remain `3px`.
The existing focus taxonomy retains only `color`, `width`, and `offset`.
`CivicNestSemanticTokenPath` also remains the original closed list. The legacy
property is now marked `@deprecated` and emits a development-only
once-per-session warning that identifies the replacement tokens; it is not
redirected to either new value.

The following matrix records the initial service-level migration at
`caa44ab`; the newer shared-card integration is recorded below.

| Owner                                         | Migration status and verification responsibility                                                                            |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Frontend Platform / Platform Contract Steward | Owns the token definitions, unchanged old types/value, contrast review, deprecation window, and major-release removal gate. |
| Permits service owner                         | Migrates independently to `colorOnLightSurface`; verifies keyboard focus and the appointment loading/success status.        |
| Community Services owner                      | Migrates independently to `colorOnLightSurface`; verifies keyboard focus, error alert, retry, and success status.           |
| Resident Support owner                        | Remains on the legacy alias during the window; verifies keyboard focus and validation error association.                    |
| Accessibility reviewer                        | Reviews visual contrast, keyboard behavior, forced-colors rendering, semantic structure, and status/error communication.    |

At that historical revision, Permits and Community Services overrode the
focus custom property on their light-surface content sections, while Resident
Support and `ServiceCard` consumed the old focus color. The current state is
described in the cross-service update below.

### Concrete consumer change

The Permits and Community Services migration changes only the token import and
the value assigned to the existing focus custom property:

```diff
- import { civicNestSemanticTokenTaxonomy } from "@civicnest/design-tokens";
+ import { civicNestFocusRingTokens } from "@civicnest/design-tokens";
  const focusRingStyle = {
-   "--cn-focus-ring-color": civicNestSemanticTokenTaxonomy.focus.ring.color,
+   "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
  };
```

The migrated value is `#005fcc`; the old taxonomy path remains available as
`#183229` for unmigrated consumers during the deprecation window. The checked-in
implementations are [Permits](../services/permits/index.tsx) and
[Community Services](../services/community-services/index.tsx).

## Backward-compatible type verification

The consumer fixture preserves a snapshot of the previous
`CivicNestSemanticTokenPath` union and asserts exact type equality with the
current export. Its exhaustive path-value map also proves each old path still
resolves. A separate literal constructs the previously valid focus-subtree
shape with only `color`, `width`, and `offset`, and a legacy consumer accepts
the unchanged `CivicNestSemanticTokenTaxonomy` type. Replacement values are
checked separately through `CivicNestFocusRingTokens`.

## Accessibility comparison and verification

Ratios use WCAG relative luminance and are compared against adjacent
representative surfaces. The focus indicator target is at least 3:1.

| Path and surface                                  | Foreground / adjacent surface | Contrast | Result                                                                  |
| ------------------------------------------------- | ----------------------------- | -------: | ----------------------------------------------------------------------- |
| Legacy `focus.ring.color` on white                | `#183229` / `#ffffff`         |  13.75:1 | Pass; original value retained.                                          |
| Legacy `focus.ring.color` on dark neutral         | `#183229` / `#183229`         |      1:1 | Fail; illustrates why one ambiguous color cannot support both surfaces. |
| Replacement `colorOnLightSurface` on white        | `#005fcc` / `#ffffff`         |   5.98:1 | Pass; deliberate visual change.                                         |
| Replacement `colorOnLightSurface` on hover green  | `#005fcc` / `#edf5f0`         |   5.39:1 | Pass.                                                                   |
| Replacement `colorOnLightSurface` on active green | `#005fcc` / `#dcebe1`         |   4.85:1 | Pass.                                                                   |
| Replacement `colorOnDarkSurface` on dark neutral  | `#ffffff` / `#183229`         |  13.75:1 | Pass.                                                                   |

Both paths use the same solid `3px` `:focus-visible` outline and `3px`
offset; the existing forced-colors rule sets the outline to `CanvasText`.
Automated consumer checks tab to migrated actions and the unmigrated input,
verify Enter activates retry, retain article/region names, and assert Permit
status plus Community Services alert-to-status communication. The legacy
Resident Support input retains `aria-invalid` and `aria-describedby` pointing
to its visible alert. Test data is synthetic.

| Verification                                                                                                              | Result                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm contracts`                                                                                                          | Pass on replacement-only revision `bdb2c2c`; validates public exports, exhaustive old path fixture, and typecheck.                                                                                                                                                                              |
| `pnpm check`                                                                                                              | Pass on replacement-only revision `bdb2c2c`; full check includes lint, boundaries, contracts, tests, formatting, typecheck, and production build.                                                                                                                                               |
| `pnpm contracts` on [`caa44ab`](https://github.com/okonpatrick/CivicNest/commit/caa44ab1188cd0bd52427f883add4f42b23c46a1) | Pass on 2026-11-28; 5 focused design-token tests passed, including type compatibility and both migration paths.                                                                                                                                                                                 |
| Focused service and workspace tests                                                                                       | Pass on 2026-11-28; 20 tests across design-token contract, workspace, Permits, Community Services, and Resident Support passed.                                                                                                                                                                 |
| `pnpm check` on [`caa44ab`](https://github.com/okonpatrick/CivicNest/commit/caa44ab1188cd0bd52427f883add4f42b23c46a1)     | Pass on 2026-11-28; lint, boundaries (25 source files), contracts, all 26 tests in 9 files, formatting, typecheck, and 39-module build passed.                                                                                                                                                  |
| Chromium keyboard and visual review at 100%                                                                               | Pass on 2026-11-28; Tab focus showed `#005fcc solid 3px` for migrated services and `#183229 solid 3px` for legacy Resident Support. Enter on Community Services changed the synthetic error alert to success status; Resident Support showed its validation alert and kept `aria-invalid=true`. |
| Chromium 200% zoom and narrow reflow                                                                                      | Pass on 2026-11-28; CSS viewport was 640px with 632px document scroll width (no horizontal overflow). Migrated keyboard focus remained visible.                                                                                                                                                 |
| Chromium forced-colors emulation                                                                                          | Pass on 2026-11-28; focused migrated action retained `:focus-visible` and a solid 3px system black (`CanvasText`) outline. This is browser emulation, not OS-level assistive-technology certification.                                                                                          |

## Cross-service contract update (2026-11-30)

The Resident Support, Permits, and Community Services fragments now use the
same shared `ServiceCard` focus behavior. `ServiceCard` supplies
`civicNestFocusRingTokens.colorOnLightSurface` (`#005fcc`); service modules no
longer import the focus token or set local focus custom properties. This
removes the previous per-service override and brings Resident Support onto the
canonical focus color without changing component props, heading structure,
status/error semantics, or service-owned synthetic states.

The focused compatibility consumer imports shared components through
`@civicnest/ui`, and `pnpm contracts` compiles that consumer. `pnpm check`
passes on this integration state: lint, dependency boundaries, contracts,
all 33 tests, formatting, TypeScript, and the production build. Chromium
inspection at 320, 768, and 1280 px confirmed the visible 3 px focus outline,
keyboard traversal, responsive wrapping, and no horizontal overflow. The full
cross-service record is in
[core component contract validation](./core-component-contract-validation.md).

## Safe rollback

If the shared focus behavior causes a regression, review and revert only the
`ServiceCard` focus-token change in `packages/ui/index.tsx` with the shared
package owner. Do not reintroduce per-service focus overrides. Keep unrelated
markup, keyboard handling, roles, error associations, and status copy intact.
Run the focused service test and `pnpm contracts`, then `pnpm check`; confirm
visible focus and status/error behavior before retrying. Record the source
revision and a sanitized failure category. If a package downgrade is
required, pin a compatible version that still exposes the legacy alias; never
rely on an implicit shared-package substitution.
