type CorrelationId = `SYNTHETIC-DEMO-CORRELATION-${string}`;
type IdempotencyKey = `SYNTHETIC-DEMO-IDEMPOTENCY-${string}`;
type ConfirmationReference = `DEMO-ONLY-NOT-A-BOOKING-${string}`;
type RecoveryMethod = "correction" | "retry";
type DemoAttempt = 1 | 2;
type RequestFailureClass =
  "service-unavailable" | "outcome-uncertain" | "unexpected-client-error";

type RequestIdentity = {
  correlationId: CorrelationId;
  idempotencyKey: IdempotencyKey;
};

type RequestAttempt = RequestIdentity & {
  attempt: DemoAttempt;
  recoveryMethod?: RecoveryMethod;
};

type RequestFailure = RequestIdentity & {
  status: "failure";
  failureClass: RequestFailureClass;
  recoveryAction: "retry-same-action" | "contact-service";
  residentMessage: string;
  attempt: DemoAttempt;
};

export type RequestState =
  | { status: "initial" }
  | { status: "draft"; recoveryMethod?: "correction" }
  | {
      status: "invalid";
      failureClass: "invalid-input";
      errors: readonly string[];
      residentMessage: string;
    }
  | ({ status: "submitting" } & RequestAttempt)
  | ({
      status: "success";
      confirmationReference: ConfirmationReference;
    } & RequestIdentity)
  | RequestFailure
  | ({
      status: "recovered";
      recoveryMethod: RecoveryMethod;
      confirmationReference: ConfirmationReference;
    } & RequestIdentity);

export type RequestStateEvent =
  | { type: "edit" }
  | { type: "validation-failed"; errors: readonly string[] }
  | ({ type: "submit" } & RequestIdentity)
  | { type: "succeed"; confirmationReference: ConfirmationReference }
  | { type: "fail"; failureClass: RequestFailureClass }
  | { type: "retry" }
  | { type: "reset" };

type RequestTransitionResult =
  | { accepted: true; state: RequestState }
  | { accepted: false; state: RequestState; reason: string };

const maxDemoRetries = 1;

const failureMessages: Record<RequestFailureClass, string> = {
  "service-unavailable":
    "The service is temporarily unavailable. You can try this example once more.",
  "outcome-uncertain":
    "We could not confirm whether this request completed. Contact the service team before submitting it again.",
  "unexpected-client-error":
    "We could not complete this request. Contact the service team for help.",
};

function denied(state: RequestState, reason: string): RequestTransitionResult {
  return { accepted: false, state, reason };
}

function accepted(state: RequestState): RequestTransitionResult {
  return { accepted: true, state };
}

function getFailureMessage(
  failureClass: RequestFailureClass,
  recoveryAction: RequestFailure["recoveryAction"],
): string {
  if (
    failureClass === "service-unavailable" &&
    recoveryAction === "contact-service"
  ) {
    return "The service is still unavailable. Contact the service team for help.";
  }
  return failureMessages[failureClass];
}

export function transitionRequestState(
  state: RequestState,
  event: RequestStateEvent,
): RequestTransitionResult {
  switch (event.type) {
    case "edit":
      if (state.status === "initial") return accepted({ status: "draft" });
      if (state.status === "invalid") {
        return accepted({ status: "draft", recoveryMethod: "correction" });
      }
      if (state.status === "draft") return accepted(state);
      return denied(
        state,
        "Editing is not allowed while submitting or after completion.",
      );

    case "validation-failed":
      if (
        state.status === "initial" ||
        state.status === "draft" ||
        state.status === "invalid"
      ) {
        return accepted({
          status: "invalid",
          failureClass: "invalid-input",
          errors: event.errors,
          residentMessage:
            "Check the highlighted fields and correct them before continuing.",
        });
      }
      return denied(state, "Validation can only run before submission.");

    case "submit":
      if (state.status !== "draft") {
        return denied(state, "Only an editable draft can be submitted.");
      }
      return accepted({
        status: "submitting",
        correlationId: event.correlationId,
        idempotencyKey: event.idempotencyKey,
        attempt: 1,
        ...(state.recoveryMethod
          ? { recoveryMethod: state.recoveryMethod }
          : {}),
      });

    case "succeed":
      if (state.status !== "submitting") {
        return denied(state, "Only a submitting request can succeed.");
      }
      if (state.recoveryMethod) {
        return accepted({
          status: "recovered",
          correlationId: state.correlationId,
          idempotencyKey: state.idempotencyKey,
          recoveryMethod: state.recoveryMethod,
          confirmationReference: event.confirmationReference,
        });
      }
      return accepted({
        status: "success",
        correlationId: state.correlationId,
        idempotencyKey: state.idempotencyKey,
        confirmationReference: event.confirmationReference,
      });

    case "fail": {
      if (state.status !== "submitting") {
        return denied(state, "Only a submitting request can fail.");
      }
      const recoveryAction =
        event.failureClass === "service-unavailable" &&
        state.attempt <= maxDemoRetries
          ? "retry-same-action"
          : "contact-service";
      return accepted({
        status: "failure",
        correlationId: state.correlationId,
        idempotencyKey: state.idempotencyKey,
        attempt: state.attempt,
        failureClass: event.failureClass,
        recoveryAction,
        residentMessage: getFailureMessage(event.failureClass, recoveryAction),
      });
    }

    case "retry":
      if (
        state.status !== "failure" ||
        state.failureClass !== "service-unavailable" ||
        state.recoveryAction !== "retry-same-action" ||
        state.attempt !== 1
      ) {
        return denied(
          state,
          "No automatic retry is available for this failure.",
        );
      }
      return accepted({
        status: "submitting",
        correlationId: state.correlationId,
        idempotencyKey: state.idempotencyKey,
        attempt: 2,
        recoveryMethod: "retry",
      });

    case "reset":
      if (state.status === "success" || state.status === "recovered") {
        return accepted({ status: "initial" });
      }
      return denied(
        state,
        "Reset is only available after a confirmed success or recovery.",
      );
  }
}
