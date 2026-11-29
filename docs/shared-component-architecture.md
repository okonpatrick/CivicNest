# Shared component architecture decision

## Decision record

- **Status:** Accepted for the initial CivicNest frontend
- **Decision date:** 2026-11-29
- **Scope:** Ownership, dependencies, and consumer contracts for reusable
  React components in `packages/ui/`; this does not create an independently
  published or deployed package.

### Context

Resident Support, Permits, and Community Services need consistent,
accessible presentation without transferring service-specific responsibilities
to the platform. The repository is one strict-TypeScript Vite application;
source package boundaries exist, but there is no independent package
publishing or deployment pipeline.

### Decision

Keep the shared React component surface intentionally small. Promote a
component to `packages/ui/` when there is demonstrated cross-service need for
the same generic interaction or presentation contract. The shared component
owns generic semantics, accessible interaction behavior, token use, and
documented responsive/focus guarantees.

Service modules own municipal wording, routes, synthetic request models,
business validation rules, loading/error/success content, and page
composition. Shared components must not import service modules or define
service-specific concepts, data, or copy. Service modules may depend on
documented package-root APIs; they must not reach implementation paths.

The dependency direction is:

```text
service modules -> @civicnest/ui -> @civicnest/design-tokens
service modules -> @civicnest/utils
```

The host may compose service modules and consume shared package roots. The
reverse dependency from a shared package into a service is prohibited.
Canonical synthetic data stays in its owning service. A service may deliberately
export a verification example from its own public root, as Permits does for
`permitsSuccessDemoFixture`; the UI package never owns or exports that data.
Consumer examples under `consumer-fixtures/<service>/` compile against those
documented public imports.

### Public contract and CSS delivery

`@civicnest/ui` is the only supported component import path. Its current
`packages/ui/index.tsx` root deliberately exports `ServiceCard` and
`ServiceCardProps`; implementation files, selectors, and style paths are
private. Every public component must follow the required documentation format
in the [component contract guide](./component-contract-guide.md), and every
export must be listed in [public contracts](./public-contracts.md).

The current host loads `src/styles.css` once in the single Vite application;
that file currently includes rules for `.service-card`. Those selectors are
implementation details, not a supported consumer styling API. Shared
components consume roles from the public `@civicnest/design-tokens` entry
point. Before independent UI package delivery is considered, its required
styles must be packaged through the public entry point and verified in a
consumer build; consumers must never compensate with copied token values or
deep imports.

### Navigation state and composition

The shared `SiteNavigation` accepts consumer-owned `{ href, label, current? }`
items and a required landmark `label`. A service or host resolves its own
route and passes `current: true` for the one current page; the component
reflects that state using `aria-current="page"` on the native anchor. It does
not import or call a routing library, infer the current route from global
location, or embed service paths. This narrow prop keeps routing replaceable
and lets modules test navigation with plain links. Consumers remain responsible
for matching route state, providing meaningful link text, and supplying valid
destinations. Duplicate destinations do not collide in component list keys.

The component's required navigation label distinguishes the native `nav`
landmark from other navigation sets. Consumers must avoid duplicate landmark
labels when a page has multiple navigation regions. Likewise, `Heading` emits
the requested native level rather than inventing a hierarchy; the composing
page owner must use one logical `h1` and avoid skipped levels. The
[component contract guide](./component-contract-guide.md) records these
responsibilities and the native landmark/ARIA behavior.

### Trade-offs and rejected alternatives

| Option                                                 | Reuse                                                                                             | Release independence                                                                                                            | Change risk                                                                                                                                                                                    |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keep all UI in service modules                         | Lowest coordination, but duplicated accessible patterns can drift and bug fixes must be repeated. | Services remain independently owned, although all are currently built with the host.                                            | Divergent markup, keyboard, and focus behavior grows as duplication accumulates.                                                                                                               |
| Promote every potentially reusable pattern immediately | Maximizes nominal sharing.                                                                        | No actual independent release capability is gained in this Vite workspace.                                                      | Premature abstractions encode assumptions before multiple consumers establish a stable need; generic props and shared changes increase coordination and compatibility risk.                    |
| Share only demonstrated generic contracts (selected)   | Reuses stable accessible patterns while keeping content and workflow local.                       | Ownership is separated in source, but components still ship with the host build and do not have an independent release cadence. | A small public API limits coupling; changes still require consumer review and contract tests because shared behavior can affect every service.                                                 |
| Publish/deploy the UI package separately now           | Reuse remains possible through versioned package APIs.                                            | Highest potential independence.                                                                                                 | Requires real artifact, CSS, dependency, compatibility, release, and support controls not present today; adding them now creates operational and integration risk without a demonstrated need. |

Treat every public prop, semantic relationship, keyboard behavior, focus
guarantee, responsive promise, and documented limitation as a compatibility
commitment. Use the existing package versioning policy in
[public contracts](./public-contracts.md): additive compatible props or
exports may be minor; removing or changing existing props or documented
behavior incompatibly is major. This policy governs source compatibility now;
it does not imply a package has been published.

### Revisit triggers

Reconsider this decision when multiple real consumers demonstrate a shared
need not met by the current API, a component change repeatedly creates
cross-service coordination, or teams require independently published UI
artifacts. Before broadening the API or adding package infrastructure, record
the concrete consumers, accessibility requirements, compatibility impact,
CSS delivery, owners, and operational cost. Do not generalize a one-off service
workflow to predict a hypothetical future consumer.

### Verification

From a clean checkout, run:

```powershell
pnpm install --frozen-lockfile
pnpm contracts
pnpm boundaries
```

`pnpm contracts` verifies the documented `@civicnest/ui` exports and compiles
the representative service consumers together with their checked-in synthetic
fixtures. `pnpm boundaries` rejects imports that bypass public package roots
or reverse the shared-package/service dependency direction. `pnpm check` runs
both checks along with the project test, formatting, typecheck, and build
gates.
