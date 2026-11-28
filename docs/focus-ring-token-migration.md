# Focus-ring token migration record

## Phase 1: Replacement-only source release

- **Status:** Implemented on the task branch before deprecation or service
  migration. No package registry or publishing automation is configured, so
  this is a source-level release step, not an external package publication.
- **Package owner:** Frontend Platform / Platform Contract Steward.
- **Affected contract:** `@civicnest/design-tokens` package-root exports
  `civicNestFocusRingTokens` and `CivicNestFocusRingTokens`.
- **Compatibility classification:** Additive minor change. It introduces two
  optional values through a separate export; the established
  `CivicNestSemanticTokenTaxonomy` structure and closed
  `CivicNestSemanticTokenPath` union are unchanged.
- **Proposed version sequence:** The replacement-only source revision is the
  first step (proposed `0.2.0`). A later revision may deprecate
  `focus.ring.color` (proposed `0.3.0`) only after this replacement-only
  revision is available on the task branch. These are illustrative package
  versions, not published artifacts.
- **Visual-contract change:** Consumers that opt in to
  `colorOnLightSurface` choose a blue focus ring (`#005fcc`) instead of the
  existing dark neutral (`#183229`). `colorOnDarkSurface` supplies white
  (`#ffffff`) for dark surfaces. Existing consumers keep their unchanged
  taxonomy and focus values.
- **Next step:** Keep service modules on the legacy path in this replacement
  revision. In the next independently reviewable source revision, add the
  deprecation notice and warning while preserving the original value, then
  migrate Permits and Community Services independently. Resident Support
  remains an unmigrated compatibility consumer.

## Backward-compatibility type evidence

The downstream-style `consumer-fixtures/design-tokens/index.ts` compiles the
previous `CivicNestSemanticTokenPath` exhaustively by mapping every path in a
`Record`-like mapped type and proving the taxonomy's leaf paths equal that
union. It also constructs the previous focus-subtree shape with only
`color`, `width`, and `offset`. Replacement colors are imported and checked
through their separate opt-in type; neither replacement value is added to the
old path union or taxonomy.

## Accessibility comparison

Ratios use WCAG relative luminance and are compared against adjacent supported
surfaces. The focus indicator target is at least 3:1.

| Path and surface                                  | Foreground / adjacent surface | Contrast | Result                                 |
| ------------------------------------------------- | ----------------------------- | -------: | -------------------------------------- |
| Existing `focus.ring.color` on white              | `#183229` / `#ffffff`         |  13.75:1 | Pass; existing behavior retained.      |
| Replacement `colorOnLightSurface` on white        | `#005fcc` / `#ffffff`         |   5.98:1 | Pass; deliberate opt-in visual change. |
| Replacement `colorOnLightSurface` on hover green  | `#005fcc` / `#edf5f0`         |   5.39:1 | Pass.                                  |
| Replacement `colorOnLightSurface` on active green | `#005fcc` / `#dcebe1`         |   4.85:1 | Pass.                                  |
| Replacement `colorOnDarkSurface` on dark neutral  | `#ffffff` / `#183229`         |  13.75:1 | Pass.                                  |

The service migration and its legacy-path accessibility comparison are
recorded in Phase 2 after those changes and checks are complete.

## Checks for this phase

```powershell
pnpm contracts
pnpm check
```

The consumer fixture proves that prior path/type consumers continue to
type-check while replacement consumers can explicitly import the new object.
No package publication is claimed by this record.
