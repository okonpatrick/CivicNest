# CivicNest

CivicNest is a React and TypeScript frontend built with Vite.

For setup, boundaries, testing, data-safety, submission, and troubleshooting,
see the [contributor guide](./docs/contributing.md).

## Get started

Requires Node.js 20.19+ or 22.12+.

```sh
pnpm install
cp .env.example .env.local
pnpm dev
```

On PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.
`.env.local` is required for startup, is ignored, and should contain local
configuration only.

Vite prints a local URL when the development server is ready. Open that URL to
see the CivicNest welcome screen. The entry point is `src/main.tsx`, which
imports `src/styles.css` once for the application.

Run the unit tests with `pnpm test` and create a production build with
`pnpm build`.

## Local quality gates

Use the package scripts as the single entry point for repeatable checks:

| Command             | Check                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm typecheck`    | Strict TypeScript check, including unused locals/parameters and safer indexed/optional access |
| `pnpm lint`         | Type-aware ESLint rules for TS/TSX; unused code and unsafe TypeScript patterns fail           |
| `pnpm test`         | Run the Vitest and Testing Library suite in jsdom with shared test setup                      |
| `pnpm format:check` | Verify Prettier formatting without modifying files                                            |
| `pnpm format`       | Apply Prettier formatting to supported source, config, and Markdown files                     |
| `pnpm build`        | Type-check and create the production bundle                                                   |
| `pnpm check`        | Run lint, tests, formatting verification, and the type-checked production build               |

The TypeScript project includes `src/`, `packages/`, and `services/`, so the
same strict checks apply as shared platform packages and service modules are
added. ESLint applies typed rules to TypeScript in those areas and React hook
and refresh rules only to TSX files.

Vitest uses the `jsdom` environment and loads `src/test/setup.ts` before each
test file for shared Testing Library matchers and automatic DOM cleanup.

For an early local spike, the full `pnpm check` can be advisory while code is
still changing; use `pnpm format` to fix formatting. Before requesting review
or preparing a release candidate, `pnpm typecheck`, `pnpm lint`, `pnpm test`,
`pnpm format:check`, and `pnpm build` are blocking. `pnpm check` runs the
blocking checks together. These local commands provide reproducible evidence
for contributors and a future automation pipeline to invoke; they do not
replace continuous integration.

Keeping the aggregate gate advisory during early exploration avoids slowing
down low-risk experiments. Making type, test, formatting, and production-build
checks blocking before review or release helps municipal service teams catch
regressions early and make dependable changes for residents and service staff.
Future CI can run these same reproducible commands as an additional safeguard.

See [the quality-gate verification receipt](./docs/quality-gates.md) for the
executed command results and tool versions.

## Workspace architecture

See the [workspace boundary decision](./docs/workspace-design.md) for the
dependency map, service ownership and review roles, and the trade-offs behind
the initial single-build layout.

For the Sprint 2 missed-bin module boundary, synthetic adapter, state mapping,
error containment, and release limitations, see the
[missed-bin module architecture](./docs/missed-bin-module-architecture.md).

For the portfolio demonstration, deterministic missed-bin outcomes, isolated
candidate release record, recovery drill, and Month 5 handoff, see the
[Month 5 Sprint 2 handoff](./docs/month-05-sprint-2-handoff.md).

For the Permits service ownership, public boundary, appointment state mapping,
and Month 6 Sprint 1 evidence (including the portfolio demonstration, known
limitations, and facility-access integration assumptions), see the
[Permits module contract](./docs/month-06-sprint-1-permits-module-contract.md),
the [Permits release record](./docs/permits-release-record.md), and the
[Permits recovery drill](./docs/permits-recovery-drill.md).

## Baseline verification

- `pnpm dev` starts the local Vite application and serves the welcome screen.
- `pnpm test` runs the Testing Library render test, which checks the visible
  CivicNest heading and local-services description.
- `pnpm build` type-checks the project and creates the production build.

See [the baseline verification receipt](./docs/baseline-verification.md) for
the recorded test output and live startup/browser checks.

## Configuration and synthetic test data

See [the configuration and test-data rules](./docs/configuration-and-test-data.md)
for the required typed runtime setting and secret handling, and the
[synthetic-data policy](./docs/synthetic-data-policy.md) for fixture ownership,
review, naming, storage, removal, and clean-checkout reproduction.

For service-owned deterministic fixture sets, their safe-data review, and
consumer inventory, see the [synthetic fixture catalogue](./docs/synthetic-fixture-catalogue.md).

For the reproducible Sprint 1 contract, boundary, and safe-data evidence, see
the [Month 5 Sprint 1 evidence record](./docs/month-05-sprint-1-evidence.md).

For the typed service-neutral request lifecycle, failure classes, and legal
state transitions, see the [request state contract](./docs/request-state-contract.md).

For the token-system taxonomy, local portfolio walkthrough, release workflow,
rollback guidance, and readiness review, see the
[token-system handoff](./docs/token-system-handoff.md).
