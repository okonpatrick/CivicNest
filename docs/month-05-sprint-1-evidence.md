# Month 5 Sprint 1: contract and fixture evidence

## Verification run

Run from the repository root on the task branch after `pnpm install
--frozen-lockfile`. The workspace uses the lockfile-pinned pnpm toolchain,
TypeScript, React, Vite, CSS, Vitest, and Testing Library; no external service
or production data is required.

| Command                                                                                                                                                                                                                                                                                                        | Expected result                                                                                   | Evidence                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm exec vitest run services/resident-support/demo-fixtures.test.ts services/resident-support/fixture-render.test.tsx services/permits/demo-fixtures.test.ts services/permits/fixture-render.test.tsx services/community-services/demo-fixtures.test.ts services/community-services/fixture-render.test.tsx` | Service-owned fixture shape and resident-visible shared-component states pass.                    | Focused fixtures cover empty, editable draft, multiple errors, loading, success, failure/retry control, and recovered confirmation.                                                              |
| `pnpm typecheck`                                                                                                                                                                                                                                                                                               | TypeScript exits 0.                                                                               | Fixtures satisfy the shared discriminated `RequestState` type.                                                                                                                                   |
| `pnpm boundaries`                                                                                                                                                                                                                                                                                              | Boundary scan exits 0 and controlled negative examples are rejected.                              | Scans `consumer-fixtures/`; cross-service fixture, shared-package-to-fixture, consumer deep-fixture, and private shared-package imports are rejected; approved package-root imports are allowed. |
| `pnpm test`                                                                                                                                                                                                                                                                                                    | All Vitest tests pass.                                                                            | Includes fixture contract/render suites and existing service, component, and request-transition tests.                                                                                           |
| `pnpm build`                                                                                                                                                                                                                                                                                                   | Type-check and Vite production build exit 0.                                                      | Build output is generated under ignored `dist/`; it is not fixture source.                                                                                                                       |
| `pnpm check`                                                                                                                                                                                                                                                                                                   | Lint, boundaries, public contracts, tests, formatting, type-check, and production build all pass. | Aggregate reproducible quality gate.                                                                                                                                                             |

The verification uses the current checked-out workspace and installed
lockfile-consistent dependencies as an equivalent reproducible workspace.
No new dependency or service integration is introduced. Test submissions use
explicit synthetic outcomes and deferred promises where progress must remain
visible; there are no live requests or random, clock-derived, or
delay-dependent fixture results.

The initial Task 4 aggregate outcome was `pnpm check` with 43 source files
inspected by the boundary checker, 29 controlled boundary-rule cases, 21
Vitest files and 58 passing tests, and a production build of 45 modules.
Subsequent follow-ups expand the checked source scope and update this record
below; this earlier count is retained only as historical context.

### Required fixture-state and consumer-boundary follow-up

The empty and loading render cases now read their visible title, description,
and status text from the corresponding service-owned fixture entry before
passing that content to `EmptyState` and `LoadingIndicator`. The boundary scan
now includes `consumer-fixtures/`; controlled cases allow its public package
root import and reject a private relative fixture import.

Follow-up verification passed: `pnpm test` (21 files, 58 tests),
`pnpm typecheck`, `pnpm boundaries` (48 source files, 31 controlled
boundary-rule cases, and one command-level case), and Prettier checks for the
changed source files.

### Computed import-path policy

The boundary checker accepts dynamic imports only when their module path is a
fixed string literal (including a template with no substitutions). It rejects
computed `import()` and `require()` paths in scanned source with a diagnostic,
because an assembled runtime destination cannot be reliably checked against
service ownership, fixture privacy, or public package entry points. Controlled
cases cover a computed service-fixture package path, a computed relative
consumer-fixture path, and a computed private-package `require`; fixed public
package imports and fixed same-service imports remain allowed under their
existing rules. This conservative policy also disallows computed paths to
external modules; use a fixed path or revise the boundary policy with explicit
coverage rather than suppressing the diagnostic.

The checker is a source-level guard for statically recognizable import syntax,
not a sandbox or proof about arbitrary runtime behavior. It does not resolve
string values through variables, evaluate generated code, or inspect external
code; computed module paths are therefore rejected rather than guessed.

Final-state verification: `pnpm check` passed on the workspace containing
these boundary changes and this evidence update. Results: lint passed;
boundaries inspected 48 source files and passed 34 controlled rule cases plus
one command-level case; public contracts verified 69 documented exports and
the consumer TypeScript project; contract tests passed (5 tests); the full
Vitest suite passed (21 files, 58 tests); formatting passed; TypeScript
type-check passed; and Vite built all 45 production modules successfully.
The installed pnpm dependencies matched the lockfile. Existing design-token
deprecation notices appeared during tests but did not fail the quality gate.

## Safe-data review record

Review scope: all three service-owned `demo-fixtures.ts` libraries, their
fixture and render tests, `docs/synthetic-data-policy.md`,
`docs/synthetic-fixture-catalogue.md`, this evidence record, the local rendered
examples asserted by the render tests, the test output, and the ignored
production bundle produced by `pnpm build`.

Review checklist and outcome:

- [x] Fixture source uses conspicuous `SYNTHETIC-DEMO` and `DEMO-ONLY`
      identifiers, a non-deliverable imaginary location, and no resident names,
      contacts, real addresses, or real request records.
- [x] Rendered states are synthetic labels and messages. Confirmations state
      that no municipal service was contacted; failure messages expose no
      exception, stack trace, infrastructure name, credential, or operational
      detail.
- [x] Tests and captured command output use fixed demo values. No snapshots or
      screenshots were added.
- [x] Documentation and test data were reviewed for production exports,
      personal information, secrets, live endpoints, and unreviewed external data.
- [x] A targeted pattern scan found only the policy's explicitly reserved
      `demo-resident@example.invalid` example; it is non-deliverable and was
      reviewed as intentional. Generated `dist/` and `build/` scans found no
      candidate email, secret-assignment, or street-address patterns.
- [x] Generated `dist/` output was regenerated by the passing production build;
      both `dist/` and the existing `build/` service-preview artifacts were
      reviewed as derived output. They remain ignored and untracked. No
      remediation was required, so no additional artifact cleanup or rebuild was
      needed.

This is a scoped manual review supported by code/tests, not proof that arbitrary
future inputs are safe. Automated pattern checks can miss context, unusual
identifiers, or content in future screenshots and generated artifacts. Review
each changed value, rendered state, and staged diff again before publishing.
Do not add real screenshots or captured operational records.

## Failure simulation decision for Sprint 2

The Sprint 2 missed-bin module will consume its own fixed
`missedBinRequestFixtures.failure` state and explicit response mode. Its
independent preparation gate is `pnpm service:prepare resident-support`,
alongside the resident-support fixture/render tests; unrelated service
fixtures are not imported. The local demo may synchronously resolve or reject
from the selected outcome; tests will inject fixed promises or deferred
promises to inspect progress and recovery. Do not add timers, random
selection, a live endpoint, or an implied exactly-once guarantee. A retry in
the front end is only a demonstration of the shared contract; a real backend
must enforce idempotency and confirm request integrity.

## Owners and limitations

| Concern                                        | Accountable role                          | Current limitation / next action                                                                                                            |
| ---------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Synthetic-data policy and review               | Platform maintainer / repository reviewer | Review every fixture and rendered output change; automated scans are supporting evidence only.                                              |
| Shared request-state and boundary contract     | Shared platform component owner           | Keep service-neutral meanings and package-root exports compatible; run `pnpm boundaries` and `pnpm contracts`.                              |
| Missed-bin values and Sprint 2 integration     | Resident-support service owner            | Consume the service-owned fixture library without importing another service's fixture. Validate copy and input rules as synthetic examples. |
| Permit fixture shape                           | Permits service owner                     | Owns permit categories, appointment examples, and validation copy.                                                                          |
| Facility-access fixture shape                  | Community-services owner                  | Owns facility choices, access fields, and validation copy.                                                                                  |
| Production idempotency and real service status | Future backend/service owner              | Not implemented in this frontend repository; do not infer delivery or exactly-once behavior from a local confirmation.                      |

No unresolved unsafe-data finding was identified during this review. There is
no production telemetry, backend integration, package registry release, or
deployment operation in this workspace. The fixture render tests verify
semantic content and accessible roles in the test DOM; they are not browser
visual snapshots or assistive-technology integration tests.
