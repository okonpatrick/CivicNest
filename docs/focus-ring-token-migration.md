# Focus-ring token migration record

## Status and release sequence

- **Status:** Implemented as a source-level migration example; package
  publishing is not configured in this repository.
- **Package owner:** Frontend Platform / Platform Contract Steward.
- **Affected contract:** `@civicnest/design-tokens` package-root export
  `civicNestSemanticTokenTaxonomy`, including
  `focus.ring.colorOnLightSurface`, `focus.ring.colorOnDarkSurface`,
  `focus.ring.width`, `focus.ring.offset`, and the deprecated
  `focus.ring.color` alias.
- **Compatibility classification:** Additive minor package change with an
  opt-in visual-contract change for consumers that migrate. The new paths are
  available first; the old path is deprecated only after that replacement
  release. Existing consumers keep the old behavior and value.
- **Version sequence (proposed; not published):** From shared-package baseline
  `0.1.0`, `0.2.0` introduces both surface-specific replacement paths without
  changing the legacy path. `0.3.0` marks `focus.ring.color` deprecated and
  adds its development warning. Do not combine these as a first release:
  the replacement release must be available before the deprecation release.
  The checked-in source represents the post-`0.3.0` migration state. The root
  app version is not a separately published package version.
- **Visual-contract change:** Migrating a light-surface consumer changes its
  focus ring from dark neutral `#183229` to high-contrast blue `#005fcc`.
  New consumers select an explicit token for the actual surface. No existing
  name is repurposed, and no migrated service changes component structure or
  interaction behavior.
- **Deprecation window:** Starts only when the `0.3.0` deprecation notice is
  actually released. Keep the alias for at least one full minor-release cycle
  and 90 calendar days, whichever is longer. Since no registry exists, no
  publication or elapsed window is claimed here.
- **Removal condition:** Consider removal only in a future major release,
  after the minimum window and a complete minor review cycle, zero references
  remain in services/packages/tests/docs, migrated owners verify their service,
  all required checks pass, and the package owner plus affected service owners
  approve. Any outstanding consumer, regression, or rollback blocks removal.

## Ownership and affected services

| Owner role                                    | Scope and responsibility                                                                                                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Frontend Platform / Platform Contract Steward | Publishes the replacement first, preserves and documents the alias, owns token contrast evidence and package checks, and gates removal.                      |
| Permits service owner                         | Independently adopts the light-surface token and verifies appointment loading/success status and keyboard focus.                                             |
| Community Services owner                      | Independently adopts the light-surface token and verifies retry, error alert, success status, and keyboard focus.                                            |
| Resident Support owner                        | Remains on the legacy alias during the window; verifies keyboard focus and the validation error's accessible association.                                    |
| Accessibility reviewer                        | Reviews the surface-specific contrast values, visible focus, forced-colors behavior, keyboard operation, semantic structure, and status/error communication. |

## Contract and migration

The replacement API adds:

```ts
civicNestSemanticTokenTaxonomy.focus.ring.colorOnLightSurface; // "#005fcc"
civicNestSemanticTokenTaxonomy.focus.ring.colorOnDarkSurface; // "#ffffff"
```

`focus.ring.color` continues to return `#183229`; its width remains `3px` and
its offset remains `3px`. The path is marked `@deprecated` and emits a
development-only, once-per-session warning naming its replacements. It is not
silently redirected to the blue or white token.

- **Permits:** Uses `colorOnLightSurface` on its appointment-options region.
- **Community Services:** Uses `colorOnLightSurface` on its resources region.
- **Resident Support:** Intentionally remains unchanged and inherits the
  original `focus.ring.color` from `ServiceCard`.

The two migrated services are independently understandable changes: each
imports the public token from the package root and overrides only the inherited
focus custom property on its light-surface content region. The focus CSS,
markup, action names, and service state transitions are unchanged.

## Accessibility comparison and verification

All contrast ratios below use the WCAG relative-luminance calculation and
compare the focus indicator to its adjacent surface. The target for non-text
focus indicators is at least 3:1.

| Path and surface                                         | Foreground / adjacent surface | Contrast | Result                                                                                 |
| -------------------------------------------------------- | ----------------------------- | -------: | -------------------------------------------------------------------------------------- |
| Legacy `focus.ring.color` on card white                  | `#183229` / `#ffffff`         |  13.75:1 | Pass; original behavior retained.                                                      |
| Legacy `focus.ring.color` on inverse dark surface        | `#183229` / `#183229`         |      1:1 | Fails; this is why a single ambiguous color is insufficient across supported surfaces. |
| Replacement `colorOnLightSurface` on white               | `#005fcc` / `#ffffff`         |   5.98:1 | Pass; deliberate blue visual change.                                                   |
| Replacement `colorOnLightSurface` on hover green         | `#005fcc` / `#edf5f0`         |   5.39:1 | Pass.                                                                                  |
| Replacement `colorOnLightSurface` on active green        | `#005fcc` / `#dcebe1`         |   4.85:1 | Pass.                                                                                  |
| Replacement `colorOnDarkSurface` on inverse dark surface | `#ffffff` / `#183229`         |  13.75:1 | Pass.                                                                                  |

The migrated and legacy routes retain the same solid `3px` `:focus-visible`
outline, `3px` offset, native button/input keyboard operation, and
`forced-colors: active` `CanvasText` outline. Tests cover keyboard Tab and
Enter, the named service article and region, the Permit loading status, the
Community Services error alert and success status, and the legacy Resident
Support input's `aria-invalid`/`aria-describedby` validation alert. The new
tokens change only focus color; neither path changes semantic structure or
status/error wording. All test fixtures and service data are synthetic.

Checks:

```powershell
pnpm contracts
pnpm exec vitest run src/design-token-contract.test.tsx src/workspace.test.tsx services/permits/index.test.tsx services/community-services/index.test.tsx services/resident-support/index.test.tsx
pnpm check
```

The token-value checks and both old/new consumer paths are automated. Before
an actual package release, an accessibility reviewer must also inspect the
computed outline in supported browsers, high-contrast/forced-colors mode, and
zoom; this record does not claim that manual browser review or package
publication has occurred.

## Safe rollback

If either service detects a regression after adoption, its owner can revert
only that service's `focusRingStyle` override and token import (or restore the
last verified service artifact). The region then inherits the unchanged
`focus.ring.color` value from `ServiceCard`; do not change the alias's value,
remove it, or roll back unrelated markup, keyboard handling, state roles, or
error associations. Re-run the focused service test and `pnpm contracts`, then
`pnpm check`; confirm the visible focus and status/error roles still pass.
Record the failing service revision and sanitized failure category. Retry the
replacement only after the cause is understood. A package downgrade is safe
only to a version that still exports the legacy alias; pin that compatible
version explicitly rather than relying on an implicit shared-package
substitution.
