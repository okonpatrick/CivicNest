# Missed-bin module local release record

## Release identity

| Field                                    | Record                                                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                                   | Local candidate prepared for review; approval pending; not published or deployed                                                                        |
| Module boundary                          | `@civicnest/resident-support`, specifically the missed-bin journey in `services/resident-support/`                                                      |
| Displayed version                        | `Unversioned workspace source`; no independent semantic version is assigned                                                                             |
| Candidate source revision                | `b67f2cc1e1fb`; service implementation and shared package sources were unchanged from this revision when the candidate was prepared                     |
| Artifact boundary                        | `pnpm service:prepare resident-support`; `build/service-previews/resident-support/resident-support.js` and `.css`; React remains a host peer dependency |
| Candidate artifact sizes                 | JS 37.19 kB (8.60 kB gzip); CSS 10.20 kB (2.38 kB gzip)                                                                                                 |
| Candidate SHA-256                        | JS `F1C5EA39175DE73081429B6B8777E8135F005DDA9AD3BDC6736BF57173C44B33`; CSS `DB1CD7DEC5B856AC8BBA252D6B8C567D344988DC6BAD062EFCF98496B08160FC`           |
| Compatible shared workspace dependencies | `@civicnest/ui`, `@civicnest/design-tokens`, and `@civicnest/utils`; each is visibly labelled `Unversioned workspace source` in the local app           |
| Approval owner                           | Resident Support service owner; shared package owners must review any shared contract changes                                                           |
| Promotion / publication                  | Not available. The workspace has no independent module manifest, immutable artifact store, registry, release automation, deployment, or live rollback   |

The host-only version-label and documentation changes in this task are outside
the isolated service artifact boundary. The service implementation and shared
package sources included in this candidate were unchanged from the recorded
revision. Candidate artifacts under `build/` are ignored, mutable local build
outputs, not checked-in or published release artifacts. Re-run preparation
from the exact reviewed revision to reproduce and verify the checksums; do not
treat these values as a permanent release identifier.

The app's visible metadata deliberately identifies the status as unversioned
instead of displaying an invented semantic version. The Git revision and
artifact checksums in this record identify this local candidate. This is safe
build/source metadata only; it contains no environment variables, provider
configuration, endpoint, credentials, resident identifiers, or form values.

## Promotion gates

All gates below are required before a future independent release could be
approved. Local pass results are not approval or a deployment.

| Gate                             | Required evidence                                                                               | Current local evidence                                                                                                                                                                                                                                                                                  |
| -------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Service boundary and type safety | `pnpm boundaries`; selected entry dependency type-check                                         | `pnpm boundaries` passed on the task baseline; `pnpm service:prepare resident-support` type-check passed                                                                                                                                                                                                |
| Service behavior                 | Resident Support form and fixture tests pass                                                    | `pnpm service:prepare resident-support`: 11 owned tests passed                                                                                                                                                                                                                                          |
| Public shared contracts          | `pnpm contracts`; changes reviewed by affected package owners                                   | `pnpm check` is the release-level gate; no shared package source change is included                                                                                                                                                                                                                     |
| Full workspace regression        | `pnpm check`                                                                                    | Passed on the handoff worktree: lint, boundaries, contracts, all 22 test files / 67 tests, formatting, type-check, and production build                                                                                                                                                                 |
| Isolated candidate               | `pnpm service:prepare resident-support`; inspect JS/CSS outputs and confirm React peer boundary | Candidate produced with sizes and checksums above                                                                                                                                                                                                                                                       |
| Manual smoke and accessibility   | Follow the local smoke procedure below, including focus and safe synthetic outcomes             | Production-preview Chromium smoke passed for invalid-summary focus/correction, success, failure/retry/recovered success, uncertain non-retryable state, visible safe version metadata, and sibling services. Human assistive-technology/browser checks remain follow-up per the linked Month 5 evidence |
| Safe public metadata             | Inspect rendered module/dependency labels and synthetic-only notices                            | The local app labels the missed-bin module and approved shared packages as unversioned workspace source                                                                                                                                                                                                 |
| Approval                         | Resident Support service owner review; shared package owner review if their contract changes    | Pending; no approval is claimed                                                                                                                                                                                                                                                                         |

## Manual local smoke procedure

Run `pnpm dev` and open `http://localhost:5173/#missed-bin-report` (use the
local URL Vite prints if its port differs). Check the following:

1. The welcome notice and report instructions say the experience is synthetic
   and does not send municipal requests or retain resident information.
2. The release reference shows `Unversioned workspace source` for Missed-bin
   report (Resident Support), `@civicnest/ui`,
   `@civicnest/design-tokens`, and `@civicnest/utils`.
3. Submit the blank form and use the summary links to correct the fictional
   fields; complete a success path and confirm the synthetic reference and
   reset action.
4. Start another report, choose **Show failed response**, submit, and activate
   the one allowed retry. Confirm a safe failure appears before retry and a
   recovered synthetic confirmation appears afterward.
5. Start another report, choose **Show uncertain outcome**, submit, and confirm
   that the notice says not to resubmit and offers no retry.
6. Confirm the Permits and Community Services examples remain visible and
   usable. No real address, resident information, or live endpoint is needed.

The injected delayed callback is a test seam, not a local resident-facing
latency mode. Automated tests use controlled promises to inspect loading and
duplicate-submit prevention without artificial waits. The manual smoke was
performed on the production preview at `http://127.0.0.1:4173/#missed-bin-report`
in the integrated Chromium browser on 2026-12-03. It observed a synthetic
first success, invalid summary focus and correction recovery, safe failure with
retry, recovered success, and uncertain failure with no retry. It also
confirmed the displayed utility package version label and that sibling service
headings remained visible; the automated sibling tests are listed in the
recovery record.

## Available health signals and limits

- `pnpm typecheck`, `pnpm lint`, `pnpm boundaries`, `pnpm contracts`,
  `pnpm test`, `pnpm format:check`, and `pnpm build` report local command exit
  status and test/build output.
- `pnpm service:prepare resident-support` type-checks its selected dependency
  graph, runs owned tests, and builds only the module candidate.
- Testing Library checks cover visible loading, success, failure, recovery,
  false-success prevention, error containment, and unaffected siblings.
- The manual smoke procedure checks the integrated page and explicit
  synthetic-only messaging.
- Candidate JS/CSS sizes and hashes identify local outputs; they do not prove
  runtime availability or user-perceived performance by themselves.

There is no production telemetry, deployed health endpoint, automatic
promotion, artifact registry, or rollback mechanism in this repository.
Local green tests and a successful build cannot prove field availability,
screen-reader behavior, or a production error rate. The measured Lighthouse
lab baseline and its limitations are in
[`month-05-sprint-2-task-3-evidence.md`](./month-05-sprint-2-task-3-evidence.md).
