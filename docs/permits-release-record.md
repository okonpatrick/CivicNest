# Permits module local release record

## Release identity

| Field                                    | Record                                                                                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status                                   | Local candidate prepared for review; approval pending; not published or deployed                                                                                   |
| Module boundary                          | `@civicnest/permits`, implemented privately in `services/permits/` and exported via `PermitsModule` in `services/permits/index.ts`                                 |
| Displayed version                        | `Unversioned workspace source`; no independent semantic version is assigned                                                                                        |
| Candidate source revision                | Prepared from the local restoration based on `2a11fc2`; its Permits tree matched `683964ec9e06` exactly. The same restored source was later committed as `b12a288` |
| Artifact boundary                        | `pnpm service:prepare permits`; `build/service-previews/permits/permits.js` and `permits.css`; React remains a host peer dependency                                |
| Candidate artifact sizes                 | JS 32.77 kB (7.51 kB gzip); CSS 10.60 kB (2.43 kB gzip)                                                                                                            |
| Candidate SHA-256                        | JS `0482227D41B49402534577EF22E2EA2C5A8486F3320512D6E10A41F52DE5C905`; CSS `674B398B1108DF5E92C0B1E451102DC4F6938D7DCB08209B5CC79D376256682A`                      |
| Compatible shared workspace dependencies | `@civicnest/ui`, `@civicnest/design-tokens`, and `@civicnest/utils`; each is visibly labelled `Unversioned workspace source` in the app                            |
| Approval owner                           | Permits service owner; host owner approves shell integration; shared-package owners review any shared contract changes                                             |
| Promotion / publication                  | Not available. The workspace has no independent module manifest, immutable artifact store, registry, release automation, or live rollback                          |

At candidate-preparation time, workspace `HEAD` was `2a11fc2` and the restored
Permits source was a local, uncommitted worktree change. The candidate was
built and checked from that local source tree; `git diff --quiet 683964ec9e06 --
services/permits/` confirmed it matched the compatible rollback implementation.
After the final gate completed at `17:47:44.285 +01:00`, the restoration was
committed as `b12a288` at `17:56:37 +01:00`. The committed Permits tree was
verified identical to `683964ec9e06`, so the commit contains the exact source
that produced the recorded candidate. Shared package sources were not changed.
Candidate files under `build/` are ignored, mutable local build outputs rather
than checked-in or published release artifacts. Re-run
`pnpm service:prepare permits` from the reviewed source tree to reproduce and
verify the checksums; do not treat these values as a permanent release
identifier.

## Verification for the restored candidate

On 2026-12-05, the focused failure-and-retry detector passed. `pnpm
service:prepare permits` passed the dependency type-check and all 10 Permits
tests, then rebuilt `permits.js` (32.77 kB / 7.51 kB gzip) and `permits.css`
(10.60 kB / 2.43 kB gzip). The SHA-256 values match those recorded above.
The post-restoration host and sibling command passed all 8 files / 20 tests,
with no sibling or shared-package changes. The full `pnpm check` passed lint,
boundaries, contracts, all 22 test files / 77 tests, formatting, TypeScript
type-check, and production build at `2026-12-05 17:47:44.285 +01:00`, before
commit `b12a288`. These are local results only; approval remains pending. After
that commit, the focused failure-and-retry detector passed again at
`2026-12-05 20:05:52 +01:00` on the committed source.

The host application's `#token-reference` section deliberately displays
`Unversioned workspace source` instead of an invented semantic version. The Git
revision and artifact SHA-256 checksums above identify this local review
candidate. This is safe build/source metadata only; it contains no environment
variables, provider configuration, internal endpoints, credentials, resident
identifiers, or form values.

## Promotion gates

All gates below are required before a future independent release could be
approved. Local pass results are not approval or a deployment.

| Gate                             | Required evidence                                                                               | Current local evidence                                                                                                                                                                                                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Service boundary and type safety | `pnpm boundaries`; selected entry dependency type-check                                         | `pnpm boundaries` passed (53 source files; 34 controlled rule tests + 1 command-level test); `pnpm service:prepare permits` dependency type-check passed                                                                                                                     |
| Service behavior                 | Permits appointment, availability, and fixture tests pass                                       | `pnpm service:prepare permits`: 10 owned tests in `services/permits/index.test.tsx` passed; `demo-fixtures.test.ts` and `fixture-render.test.tsx` also pass in `pnpm test`                                                                                                   |
| Public shared contracts          | `pnpm contracts`; changes reviewed by affected package owners                                   | `pnpm contracts` passed (68 documented exports, consumer `tsconfig.consumers.json`, and 5 design-token contract tests); no shared package source change is included                                                                                                          |
| Full workspace regression        | `pnpm check`                                                                                    | Passed: lint, boundaries, contracts, all 22 test files / 77 tests, Prettier formatting, TypeScript type-check, and Vite production build (271.01 kB / 82.08 kB gzip JS; 10.60 kB / 2.43 kB gzip CSS)                                                                         |
| Isolated candidate               | `pnpm service:prepare permits`; inspect JS/CSS outputs and confirm React peer boundary          | Candidate produced from `services/permits/index.tsx` (11 modules transformed) with sizes and SHA-256 checksums above                                                                                                                                                         |
| Manual smoke and accessibility   | Follow the local smoke procedure below, including focus and safe synthetic outcomes             | Prior integrated Chromium walkthrough (2026-12-03), desktop Chrome physical-keyboard check (2026-12-05), and partial Windows Narrator session (2026-12-05) are recorded; open validation-summary, Narrator, and cross-browser items remain                                   |
| Safe public metadata             | Inspect rendered module/dependency labels and fictional-only notices                            | [`src/app/demo-release.ts`](../src/app/demo-release.ts), [`src/app/App.tsx`](../src/app/App.tsx), and [`src/app/App.test.tsx`](../src/app/App.test.tsx) (2 tests) verify the exact 7 rendered `<dt>`/`<dd>` labels and exclusion of env, endpoint, secret, and provider data |
| Approval                         | Permits service owner, host owner, and shared package owners (if their contracts change) review | Pending; no release approval is claimed                                                                                                                                                                                                                                      |

## Rendered version metadata inspection

Direct source and test inspection confirms that only safe, static labels are
exposed in the local demonstration:

- **Metadata source ([`src/app/demo-release.ts`](../src/app/demo-release.ts)):**
  Static `as const` `demoReleaseInformation` literal with no `import.meta.env`,
  `process.env`, URLs, credentials, or provider fields.
- **Host display ([`src/app/App.tsx`](../src/app/App.tsx), `#token-reference`):**
  Renders `<dl className="token-demo__versions">` inside the `Shared token and
release reference` region with the following exact `<dt>` / `<dd>` pairs,
  followed by `.token-demo__release-note` stating that this is one local Vite
  workspace build, no standalone package versions are assigned, and all service
  content uses synthetic examples only:
  - `Shared UI package` -> `@civicnest/ui: Unversioned workspace source`
  - `Shared token package` -> `@civicnest/design-tokens: Unversioned workspace source`
  - `Shared request-state package` -> `@civicnest/utils: Unversioned workspace source`
  - `Missed-bin report (Resident Support) module` -> `Unversioned workspace source`
  - `Resident Support module` -> `Unversioned workspace source`
  - `Permits module` -> `Unversioned workspace source`
  - `Community Services module` -> `Unversioned workspace source`
- **Automated assertion ([`src/app/App.test.tsx`](../src/app/App.test.tsx)):**
  The `renders only safe version metadata and excludes environment or provider
details` test queries the `Shared token and release reference` region, asserts
  that `dt`/`dd` pairs equal the exact 7 entries above (preventing extra
  undocumented fields), verifies the synthetic-only notice, and asserts the
  region text contains no `https?://`, `/api/`, `VITE_`, `SECRET`, `API_KEY`,
  `PASSWORD`, `endpoint`, or `provider` substrings.

## Manual local smoke procedure

Run `pnpm dev` (or `pnpm build` followed by `pnpm preview`) and open
`http://localhost:5173/#permits-appointments` (or `http://127.0.0.1:4173/#permits-appointments`
for preview). Check the following:

1. The welcome note, release reference note, and Permits section copy clearly
   state that the experience uses fictional data, does not reserve a real
   appointment, and does not send a municipal request.
2. `#token-reference` ("Shared token and release reference") displays
   `Unversioned workspace source` for `Permits module`, `@civicnest/ui`,
   `@civicnest/design-tokens`, and `@civicnest/utils`, with no environment
   variables, secrets, internal endpoints, or provider metadata.
3. In **Appointment options** (`#permits-appointments`), select **Show no sample
   windows** and activate **Search sample availability** to confirm the empty
   state; then select **Show fictional windows** and activate **Search sample
   availability** to confirm the fictional weekday window examples and
   no-reservation note.
4. Submit the blank appointment form to verify **Check the appointment
   request** focuses and lists two field links. Follow the **Permit category**
   link, select **Community event**, enter `2026-04-15` in **Preferred
   appointment date**, and submit to confirm a `recovered` result
   (`recovered after correction`) with reference
   `DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001`. Activate **Start another example** to
   reset.
5. Complete **Community event** and `2026-04-15`, leave **Show confirmed
   response** selected, and submit to verify the first-attempt synthetic
   confirmation and no-booking notice. Activate **Start another example**.
6. Complete **Community event** and `2026-04-15`, select **Show temporary service
   failure**, and submit to confirm the safe failure region with **Retry the
   same appointment request**. Activate the retry button to confirm recovery
   (`recovered after retry`). Activate **Start another example**.
7. Complete **Community event** and `2026-04-15`, select **Show uncertain
   outcome**, and submit to confirm the warning not to resubmit before status is
   checked, with no retry button offered.
8. Confirm the **Resident support** and **Community services** sections remain
   visible and usable on the shared page.

Recorded smoke and interactive evidence:

- **2026-12-03 integrated Chromium walkthrough:** Covered invalid-submit focus
  and correction, loading (`aria-busy`), confirmed success, temporary failure
  with same-request retry and recovery, and timeout-like uncertainty without
  retry across 320, 768, and 1280 CSS px viewports (recorded in
  [`month-06-sprint-1-permits-module-contract.md`](./month-06-sprint-1-permits-module-contract.md)).
- **2026-12-05 desktop Chrome physical-keyboard check:** Covered empty submit,
  summary link jump, category correction, date entry (`2026-04-15`), and
  confirmed submission, while flagging validation-summary persistence after
  entering `2026-04-15` for follow-up review (recorded in
  [`permits-screen-reader-practice-observations.md`](./permits-screen-reader-practice-observations.md)).
- **2026-12-05 restored-candidate browser attempt:** The local Vite page opened
  and accepted the fictional category, date, and temporary-failure selection.
  Browser automation timed out waiting for the submit control to become stable,
  so submit and retry were not completed in this live session. Do not count this
  as a browser smoke pass. The named `jsdom` detector and full Permits tests did
  exercise the failure region and same-request retry through recovery; the
  manual browser procedure above remains a follow-up for this candidate.

## Available health signals and limits

- `pnpm typecheck`, `pnpm lint`, `pnpm boundaries`, `pnpm contracts`,
  `pnpm test`, `pnpm format:check`, and `pnpm build` report local exit status,
  type/lint diagnostics, boundary/contract checks, and bundle output.
- `pnpm service:prepare permits` type-checks the Permits entry dependency graph,
  runs `services/permits/index.test.tsx`, and builds only `permits.js` and
  `permits.css`.
- Testing Library checks (`services/permits/index.test.tsx`,
  `services/permits/fixture-render.test.tsx`, and
  `src/app/ServiceModuleBoundary.test.tsx`) verify deterministic loading,
  duplicate-submit suppression, validation/correction recovery, retryable
  failure, retry exhaustion, non-retryable uncertainty, safe unexpected-error
  mapping, and `ServiceModuleBoundary` isolation with sibling preservation.
- Candidate JS/CSS sizes and SHA-256 checksums identify local derived artifacts;
  they do not establish runtime availability or user-perceived performance on
  their own.

Limitations of repository-only operational evidence: there is no production
telemetry, deployed health endpoint, automated promotion pipeline, immutable
artifact registry, host-side runtime version pin, or live rollback mechanism in
this workspace. Passing local tests and builds cannot establish production
availability, real-user latency, assistive-technology speech across browsers, or
backend idempotency. The three-run Lighthouse mobile lab baseline and its scope
limits are recorded in
[`month-06-sprint-1-permits-module-contract.md`](./month-06-sprint-1-permits-module-contract.md).
