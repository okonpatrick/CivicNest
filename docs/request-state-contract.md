# Request state contract and transitions

## Purpose and public surface

`@civicnest/utils` exports the service-neutral `RequestState` discriminated union,
`RequestStateEvent`, and pure `transitionRequestState` function. States describe
what a resident can observe and do; a service module remains responsible for
field rules, service wording, request payloads, and rendering shared feedback
components. This contract does not send requests or persist data.

The state meanings are:

| State        | Resident-observable meaning                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------- |
| `initial`    | No request has been started; the form is empty.                                                    |
| `draft`      | The resident can edit a request before submitting.                                                 |
| `invalid`    | Client validation found one or more errors; the resident can correct the named fields.             |
| `submitting` | A valid draft is being processed locally; duplicate activation is prevented by the consumer.       |
| `success`    | The first attempt produced a visible confirmation.                                                 |
| `failure`    | The attempt did not produce a normal confirmation; the state names a safe next action.             |
| `recovered`  | A previously invalid or failed journey completed successfully after correction or permitted retry. |

`invalid` carries failure class `invalid-input` and a list of field-level
messages. Other failure classes are deliberately distinct:

| Failure class             | Resident-safe message                                                                                                                                               | Permitted action                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `invalid-input`           | “Check the highlighted fields and correct them before continuing.”                                                                                                  | Correct fields; do not submit until valid.                                                  |
| `service-unavailable`     | “The service is temporarily unavailable. You can try this example once more.” On exhaustion: “The service is still unavailable. Contact the service team for help.” | Retry the same action once in the demonstration; contact the service team after exhaustion. |
| `outcome-uncertain`       | “We could not confirm whether this request completed. Contact the service team before submitting it again.”                                                         | Do not blindly retry; ask the service team to confirm status.                               |
| `unexpected-client-error` | “We could not complete this request. Contact the service team for help.”                                                                                            | Contact the service team.                                                                   |

Transition-owned failure messages never include exception text, stack traces,
infrastructure names, secrets, or operational diagnostics. Field-validation
messages are supplied by the owning service and must be resident-safe,
field-specific copy; never pass diagnostic text through the `errors` field.

## Legal transitions

| Current state                               | Event               | Next state               | Notes                                                                             |
| ------------------------------------------- | ------------------- | ------------------------ | --------------------------------------------------------------------------------- |
| `initial`                                   | `edit`              | `draft`                  | Begins an editable example.                                                       |
| `draft`                                     | `edit`              | `draft`                  | The resident continues editing; the request remains an editable draft.            |
| `initial`, `draft`, `invalid`               | `validation-failed` | `invalid`                | Local validation only; carries safe field messages.                               |
| `invalid`                                   | `edit`              | `draft`                  | Marks correction as the recovery path.                                            |
| `draft`                                     | `submit`            | `submitting`             | Captures fixed synthetic correlation/idempotency fields.                          |
| `submitting`                                | `succeed`           | `success` or `recovered` | Correction/retry attempts finish in `recovered`; first attempt ends in `success`. |
| `submitting`                                | `fail`              | `failure`                | Message and action are derived from a closed failure-class set.                   |
| first-attempt `service-unavailable` failure | `retry`             | `submitting`             | One retry only; same correlation ID and idempotency key are retained.             |
| `success`, `recovered`                      | `reset`             | `initial`                | A confirmed terminal outcome may start a fresh demonstration.                     |

`success`, `recovered`, and a `failure` requiring contact are terminal for the
current request. Only confirmed success or recovery can reset the example.
After a contact-required failure, the UI must not start another submission
until the service team has resolved whether the original request completed.

## Transitions prevented by the shared contract

The pure transition function returns `accepted: false` and preserves the
current state when an event is illegal. It prevents:

- submission from `initial`, `invalid`, `submitting`, or a terminal state;
- validation, editing, or a second submission while submitting;
- success/failure outcomes unless the current state is `submitting`;
- retry after timeout-like uncertainty, unexpected client error, or exhausted
  service-unavailability retry;
- changing correlation or idempotency fields during a permitted retry;
- reset before a confirmed success or recovery, including after an unresolved
  failure.

The demonstration permits at most **one retry**. Input correction is not
counted as a retry; a corrected draft is validated and submitted as the
recovery path. These rules describe local UI behavior only.

## Correlation, duplicate prevention, and backend boundary

The state carries conceptual fields with unmistakably fictional values:

- `correlationId`: `SYNTHETIC-DEMO-CORRELATION-0001`
- `idempotencyKey`: `SYNTHETIC-DEMO-IDEMPOTENCY-0001`
- confirmation reference: `DEMO-ONLY-NOT-A-BOOKING-0001`

Correlation groups attempts for diagnosis; an idempotency key represents the
intent that a retry should refer to the same operation. These values are
examples, not credentials or live request identifiers. The frontend model
cannot guarantee exactly-once processing: after an uncertain outcome, it
requires the resident to contact the service team rather than asserting that
retry is safe. For a real service, the backend remains authoritative for
idempotency enforcement, duplicate prevention, request validation, and final
request integrity.

## Determinism and verification

The transition function is synchronous, side-effect-free, and uses no live
API, random selection, clock, or timer. Tests cover each recovery path and
rejected transitions with fixed synthetic identifiers:

```powershell
pnpm exec vitest run packages/utils/request-state.test.ts
pnpm check
```

The focused test should pass all state transitions; `pnpm check` verifies
public API documentation, types, boundaries, all tests, formatting, and the
production build.
