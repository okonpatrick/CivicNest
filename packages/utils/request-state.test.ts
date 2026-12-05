import { describe, expect, it } from "vitest";
import {
  transitionRequestState,
  type RequestState,
  type RequestStateEvent,
} from "@civicnest/utils";

const identity = {
  correlationId: "SYNTHETIC-DEMO-CORRELATION-0001",
  idempotencyKey: "SYNTHETIC-DEMO-IDEMPOTENCY-0001",
} as const;
const confirmationReference = "DEMO-ONLY-NOT-A-BOOKING-0001" as const;

function apply(state: RequestState, event: RequestStateEvent): RequestState {
  const result = transitionRequestState(state, event);
  expect(result.accepted).toBe(true);
  return result.state;
}

describe("public request state contract", () => {
  it("accepts editing an existing draft without changing its state", () => {
    const draft = apply({ status: "initial" }, { type: "edit" });
    expect(draft).toEqual({ status: "draft" });
    expect(apply(draft, { type: "edit" })).toEqual(draft);
  });

  it("models draft correction, successful submission, and recovered confirmation", () => {
    const invalid = apply(
      { status: "initial" },
      {
        type: "validation-failed",
        errors: ["Choose a fictional permit category."],
      },
    );
    expect(invalid).toMatchObject({
      status: "invalid",
      failureClass: "invalid-input",
      residentMessage:
        "Check the highlighted fields and correct them before continuing.",
    });

    const draft = apply(invalid, { type: "edit" });
    const submitting = apply(draft, { type: "submit", ...identity });
    const recovered = apply(submitting, {
      type: "succeed",
      confirmationReference,
    });
    expect(recovered).toMatchObject({
      status: "recovered",
      recoveryMethod: "correction",
      ...identity,
      confirmationReference,
    });
  });

  it("allows one same-key retry after unavailability and then requires contact", () => {
    const draft = apply({ status: "initial" }, { type: "edit" });
    const submitting = apply(draft, { type: "submit", ...identity });
    const failure = apply(submitting, {
      type: "fail",
      failureClass: "service-unavailable",
    });
    expect(failure).toMatchObject({
      status: "failure",
      recoveryAction: "retry-same-action",
      residentMessage:
        "The service is temporarily unavailable. You can try this example once more.",
    });

    const retrying = apply(failure, { type: "retry" });
    expect(retrying).toMatchObject({
      status: "submitting",
      attempt: 2,
      recoveryMethod: "retry",
      ...identity,
    });
    expect(
      apply(retrying, { type: "succeed", confirmationReference }),
    ).toMatchObject({
      status: "recovered",
      recoveryMethod: "retry",
      ...identity,
      confirmationReference,
    });
    const exhausted = apply(retrying, {
      type: "fail",
      failureClass: "service-unavailable",
    });
    expect(exhausted).toMatchObject({
      status: "failure",
      recoveryAction: "contact-service",
      residentMessage:
        "The service is still unavailable. Contact the service team for help.",
    });
    expect(transitionRequestState(exhausted, { type: "reset" })).toMatchObject({
      accepted: false,
      state: exhausted,
    });
    expect(transitionRequestState(exhausted, { type: "retry" })).toMatchObject({
      accepted: false,
      state: exhausted,
    });
  });

  it.each([
    [
      "outcome-uncertain",
      "We could not confirm whether this request completed. Contact the service team before submitting it again.",
    ],
    [
      "unexpected-client-error",
      "We could not complete this request. Contact the service team for help.",
    ],
  ] as const)(
    "does not offer automatic retry for %s",
    (failureClass, message) => {
      const submitting = apply(apply({ status: "initial" }, { type: "edit" }), {
        type: "submit",
        ...identity,
      });
      const failure = apply(submitting, { type: "fail", failureClass });
      expect(failure).toMatchObject({
        status: "failure",
        recoveryAction: "contact-service",
        residentMessage: message,
      });
      const retry = transitionRequestState(failure, { type: "retry" });
      expect(retry).toMatchObject({
        accepted: false,
        state: failure,
      });
      expect(transitionRequestState(failure, { type: "edit" })).toMatchObject({
        accepted: false,
        state: failure,
      });
      expect(transitionRequestState(failure, { type: "reset" })).toMatchObject({
        accepted: false,
        state: failure,
      });
    },
  );

  it("prevents duplicate submission and illegal terminal transitions", () => {
    const submitting = apply(apply({ status: "initial" }, { type: "edit" }), {
      type: "submit",
      ...identity,
    });
    expect(
      transitionRequestState(submitting, { type: "submit", ...identity }),
    ).toMatchObject({ accepted: false, state: submitting });

    const success = apply(submitting, {
      type: "succeed",
      confirmationReference,
    });
    expect(transitionRequestState(success, { type: "retry" })).toMatchObject({
      accepted: false,
      state: success,
    });
    expect(apply(success, { type: "reset" })).toEqual({ status: "initial" });
  });
});
