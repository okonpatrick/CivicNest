# Shared component contract guide

This guide defines the documentation and compatibility baseline for
service-facing React components in `packages/ui/`.

## Public entry point and TypeScript

Consumers import named values and types from the package root only:

```tsx
import { ServiceCard, type ServiceCardProps } from "@civicnest/ui";
```

`packages/ui/index.tsx` is the current source entry point. TypeScript and Vite
map `@civicnest/ui` to that file; do not import `packages/ui/index.tsx`,
implementation files, or CSS by a deep path. Public components and their prop
types must be deliberately exported from the root and documented in
[public contracts](./public-contracts.md). Internal helpers, selectors, and
implementation files are not consumer APIs.

Use the repository's strict TypeScript configuration. Export named components
and named prop interfaces; use React's public types such as `ReactNode`, and
use `import type` for type-only dependencies. Keep props specific to a
component's stable, generic purpose. Do not use `any`, expose implementation
details as props, or add service-domain concepts to a shared type. Consumers
must be able to type-check from a clean checkout with `pnpm contracts`.

## CSS and visual ownership

The shared component owns its generic structural and interaction contract:
semantic markup, token roles, and the behavior of any controls it provides.
Use values from `@civicnest/design-tokens`; do not copy token values or import
token internals. Component implementation class names and token custom
properties are private unless explicitly documented as public.

The current application is one Vite build. `src/styles.css` is loaded by the
host and currently contains both host layout rules and the `.service-card`
rules used by `ServiceCard`. The host loads this stylesheet once; consumers
must not import it or rely on its private selectors. If the component package
is split into a separately shipped artifact, move its required CSS behind the
documented package-root import and verify that the application includes it
once before claiming independent package delivery.

Service modules own their page composition and service-specific presentation.
They must not override shared component internals or copy shared token values.
Changing a documented token role, contrast/focus behavior, responsive
guarantee, or component default is a public behavior change and requires
compatibility review even when the TypeScript API is unchanged.

## Required component documentation

Every public component gets a section in its package documentation (or a
component guide linked from the package contract table). Record all of the
following; use “not applicable” with a reason rather than omitting a heading.

| Required section                | Record                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Purpose and ownership           | Generic responsibility, intended consumers, and behavior deliberately left to services.                                                    |
| Public API                      | Every prop and exported type, including type, required/optional status, default, constraints, and compatibility commitment.                |
| Semantic HTML                   | Elements and roles rendered, heading level, and semantic relationships.                                                                    |
| Accessible name and description | How each is provided or associated, and which meaningful content the consumer must supply.                                                 |
| Keyboard behavior               | Whether the component itself is focusable, supported keys, activation behavior, and responsibility for consumer-provided children.         |
| Focus behavior                  | Focus order, visible focus indication, focus movement/retention, and any surfaces or states that change the focus treatment.               |
| Responsive behavior             | Supported content wrapping/layout behavior and breakpoints or constraints the consumer can rely on.                                        |
| Error and status handling       | Which states are owned by the component, their accessible announcements, and which errors/validation remain the consumer's responsibility. |
| Known limitations               | Unsupported use cases, caller obligations, and behaviors the component does not provide.                                                   |
| Verification                    | Tests and one practical command a consumer can run to check the contract.                                                                  |

### Current public component: `ServiceCard`

- **Purpose and ownership:** A non-interactive service-content article. It does
  not own service data, routes, forms, loading, status, or validation.
- **Public API:** `ServiceCardProps` has required `title: string` and
  `description: string`, plus optional `children?: ReactNode`. It does not
  forward arbitrary article attributes or expose styling props.
- **Semantic HTML:** Renders an `<article>` containing an `<h2>`, a paragraph,
  and then the supplied children. Generated IDs associate the article with
  its heading and description.
- **Accessible name and description:** The title supplies the article's
  accessible name through `aria-labelledby`; the description supplies its
  accessible description through `aria-describedby`. Consumers provide
  concise, meaningful text and preserve a logical page heading hierarchy.
- **Keyboard behavior:** The article is not itself focusable and handles no
  keys. Child controls retain their native keyboard behavior; consumers must
  provide operable controls with appropriate names and semantics.
- **Focus behavior:** Focusable descendants receive the shared
  `:focus-visible` outline. The existing card rules use the shared focus
  token contract, including the forced-colors `CanvasText` outline. Consumers
  must not suppress or clip that indicator.
- **Responsive behavior:** The card permits long text to wrap and uses the
  compact inset below 40rem and the wide inset at or above 40rem. The host
  owns page grid columns and outer layout.
- **Error and status handling:** The card does not announce or interpret
  errors, validation, loading, or success. Consumers render those states with
  suitable text and semantics such as `role="alert"` or `role="status"`.
- **Known limitations:** It is a fixed article structure with an `<h2>`; it is
  not a navigation item, interactive control, configurable heading-level
  primitive, or complete service page.
- **Verification:** `pnpm contracts` checks the documented export and
  compiles representative consumers; `pnpm test` covers rendered semantics
  and focus behavior.

## Service-owned fixtures and clean-checkout verification

The shared component package exports generic components, not service data.
Synthetic fixtures stay with the service that owns their domain. When a
downstream consumer needs a reusable example, that service may deliberately
export its fixture from its documented service root. For example,
[`services/permits/index.ts`](../services/permits/index.ts) exports
`permitsSuccessDemoFixture` from the `@civicnest/permits` entry point; its
definition remains in
[`services/permits/demo-fixtures.ts`](../services/permits/demo-fixtures.ts).
The representative
[`consumer-fixtures/permits/index.tsx`](../consumer-fixtures/permits/index.tsx)
imports that value from `@civicnest/permits` and uses `ServiceCard` from
`@civicnest/ui`. The fixture is fictional and must never be populated from
permit requests. This explicit service export does not make the fixture part
of the generic UI API.

From a clean checkout, run:

```powershell
pnpm install --frozen-lockfile
pnpm contracts
```

The contract check verifies documented exports of both `@civicnest/ui` and
the service-owned `@civicnest/permits` root, then TypeScript compiles the
representative consumer importing both public paths. It checks that the
fixture is actually exported by the service entry point and that the imported
fixture's fields remain type-safe. It does not add the fixture to `@civicnest/ui`.

**Clean-checkout verification receipt (2026-11-29):** Verified from a detached
Git worktree at revision
`80ae45ee2629a71a3d8ac5ff33e154d2dea10248` on Windows PowerShell with Node.js
`v22.19.0` and pnpm `10.17.1`. Before installation, the worktree had no
`node_modules/`, `dist/`, or `.env.local`.

| Command                          | Result                                                                                                                                     | Scope                                                                                                                                                                                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` | Passed; installed all 260 lockfile packages without changing the lockfile. pnpm reported its normal ignored `esbuild` build-script notice. | Fresh detached worktree; no existing dependencies or build output.                                                                                                                                                                    |
| `pnpm contracts`                 | Passed; 19 documented exports across 3 shared packages and 1 service entry point; 5 focused token contract tests passed.                   | Checked documented `@civicnest/ui` and `@civicnest/permits` exports, then strictly compiled `consumer-fixtures/permits/index.tsx`, which imports `ServiceCard` and `permitsSuccessDemoFixture` through those respective public roots. |
| `git status --short`             | Clean.                                                                                                                                     | No tracked or untracked changes after installation and verification.                                                                                                                                                                  |
