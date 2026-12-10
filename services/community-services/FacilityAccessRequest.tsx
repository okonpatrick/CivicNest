import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  ActionButton,
  AlertMessage,
  EmptyState,
  FailureFeedback,
  FormErrorSummary,
  Heading,
  LoadingIndicator,
  ResponsiveFormGrid,
  Select,
  StatusMessage,
  TextArea,
  TextInput,
} from "@civicnest/ui";
import {
  transitionRequestState,
  type RequestState,
  type RequestStateEvent,
} from "@civicnest/utils";
import {
  facilityAccessAvailabilityFixtures,
  facilityAccessRequestFixtures,
  facilityAccessRequestIdentity,
  type FacilityAccessSyntheticOutcome,
  type FacilityAccessValues,
  type FacilityAvailabilityFixture,
  type FacilityChoice,
} from "./demo-fixtures";
import "./community-services.css";

type FieldErrors = Partial<
  Record<"facilityChoice" | "requestedDate" | "visitPurpose", string>
>;
type AvailabilityState =
  | { readonly status: "idle" }
  | { readonly status: "checking" }
  | {
      readonly status: "available";
      readonly fixture: FacilityAvailabilityFixture;
    }
  | {
      readonly status: "unavailable";
      readonly fixture: FacilityAvailabilityFixture;
    };

export type FacilityAccessSubmitExample = (
  values: FacilityAccessValues,
  outcome: FacilityAccessSyntheticOutcome,
) => Promise<void>;

export interface FacilityAccessRequestProps {
  headingLevel: 3 | 4;
  onSubmitExample?: FacilityAccessSubmitExample;
}

const initialRequestState: RequestState = { status: "initial" };
const initialValues = facilityAccessRequestFixtures.empty.requestValues;
const facilityOptions = [
  {
    value: "learning-hall",
    label: "Fictional community learning hall for neighborhood workshops",
  },
  {
    value: "garden-room",
    label: "Fictional shared garden room for small group projects",
  },
  {
    value: "accessible-meeting-room",
    label: "Fictional accessible meeting room for community activities",
  },
] as const satisfies readonly {
  value: Exclude<FacilityChoice, "">;
  label: string;
}[];
const confirmationReference =
  facilityAccessRequestFixtures.success.confirmationReference;
const syntheticResponseDelayMs = 500;

function waitForSyntheticResponse(): Promise<void> {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, syntheticResponseDelayMs);
  });
}

async function submitSyntheticExample(
  _values: FacilityAccessValues,
  outcome: FacilityAccessSyntheticOutcome,
): Promise<void> {
  await waitForSyntheticResponse();
  if (outcome !== "success") {
    throw new Error("Synthetic facility-access outcome.");
  }
}

function isCalendarDate(value: string) {
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) === value
  );
}

function validate(values: FacilityAccessValues, includePurpose: boolean) {
  const nextErrors: FieldErrors = {};
  if (!values.facilityChoice) {
    nextErrors.facilityChoice = "Choose one of the fictional facilities.";
  }
  if (!isCalendarDate(values.requestedDate)) {
    nextErrors.requestedDate = "Enter a valid fictional date as YYYY-MM-DD.";
  }
  if (includePurpose && values.visitPurpose.trim().length < 10) {
    nextErrors.visitPurpose =
      "Describe the fictional visit in at least 10 characters.";
  }
  return nextErrors;
}

function getAvailabilityFixture(
  facilityChoice: Exclude<FacilityChoice, "">,
  requestedDate: string,
): FacilityAvailabilityFixture {
  const matchedFixture = Object.values(facilityAccessAvailabilityFixtures).find(
    (fixture) =>
      fixture.facilityChoice === facilityChoice &&
      fixture.requestedDate === requestedDate,
  );
  if (matchedFixture) return matchedFixture;

  return {
    outcome: "unavailable",
    facilityChoice,
    requestedDate,
    residentMessage:
      facilityAccessAvailabilityFixtures.unavailable.residentMessage,
  };
}

function getValidationMessages(errors: FieldErrors) {
  return Object.values(errors).filter((message): message is string =>
    Boolean(message),
  );
}

export function FacilityAccessRequest({
  headingLevel,
  onSubmitExample = submitSyntheticExample,
}: FacilityAccessRequestProps) {
  const componentId = useId();
  const headingId = `${componentId}-heading`;
  const formId = `${componentId}-form`;
  const facilityId = `${formId}-facility`;
  const dateId = `${formId}-date`;
  const purposeId = `${formId}-purpose`;
  const outcomeId = `${formId}-outcome`;
  const summaryRef = useRef<HTMLElement>(null);
  const availabilityRef = useRef<HTMLDivElement>(null);
  const failureRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const submittedValuesRef = useRef<FacilityAccessValues | null>(null);
  const inFlightRef = useRef(false);
  const focusFacilityAfterResetRef = useRef(false);
  const focusSummaryAfterValidationRef = useRef(false);
  const requestStateRef = useRef<RequestState>(initialRequestState);
  const [requestState, setRequestState] =
    useState<RequestState>(initialRequestState);
  const [values, setValues] = useState<FacilityAccessValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [availability, setAvailability] = useState<AvailabilityState>({
    status: "idle",
  });
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [syntheticOutcome, setSyntheticOutcome] =
    useState<FacilityAccessSyntheticOutcome>("success");

  const busy = requestState.status === "submitting";
  const terminal =
    requestState.status === "success" || requestState.status === "recovered";
  const failure = requestState.status === "failure" ? requestState : undefined;
  const canRetry =
    failure?.failureClass === "service-unavailable" &&
    failure.recoveryAction === "retry-same-action";
  const fieldsDisabled = busy || terminal || Boolean(failure);
  const hasAvailableSelection = availability.status === "available";
  const selectedFacility = facilityOptions.find(
    (option) => option.value === values.facilityChoice,
  );

  useEffect(() => {
    if (
      requestState.status === "invalid" &&
      focusSummaryAfterValidationRef.current
    ) {
      summaryRef.current?.focus();
      focusSummaryAfterValidationRef.current = false;
    }
    if (requestState.status === "failure") failureRef.current?.focus();
    if (
      requestState.status === "success" ||
      requestState.status === "recovered"
    ) {
      resultRef.current?.focus();
    }
    if (
      focusFacilityAfterResetRef.current &&
      requestState.status === "initial"
    ) {
      document.getElementById(facilityId)?.focus();
      focusFacilityAfterResetRef.current = false;
    }
  }, [facilityId, requestState]);

  useEffect(() => {
    if (
      availability.status === "available" ||
      availability.status === "unavailable"
    ) {
      availabilityRef.current?.focus();
    }
  }, [availability.status]);

  function dispatch(event: RequestStateEvent) {
    const result = transitionRequestState(requestStateRef.current, event);
    if (!result.accepted) {
      throw new Error(`Rejected facility-access transition: ${result.reason}`);
    }
    requestStateRef.current = result.state;
    setRequestState(result.state);
  }

  function update<K extends keyof FacilityAccessValues>(
    field: K,
    value: FacilityAccessValues[K],
  ) {
    const current = requestStateRef.current;
    if (
      current.status !== "initial" &&
      current.status !== "draft" &&
      current.status !== "invalid"
    ) {
      return;
    }

    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (field === "facilityChoice" || field === "requestedDate") {
      setAvailability({ status: "idle" });
    }
    dispatch({ type: "edit" });

    if (current.status === "invalid") {
      const nextErrors = validate(nextValues, Boolean(errors.visitPurpose));
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) {
        dispatch({
          type: "validation-failed",
          errors: getValidationMessages(nextErrors),
        });
      }
    } else {
      setErrors({});
    }
  }

  function showValidationErrors(nextErrors: FieldErrors) {
    setErrors(nextErrors);
    focusSummaryAfterValidationRef.current = true;
    dispatch({
      type: "validation-failed",
      errors: getValidationMessages(nextErrors),
    });
  }

  async function checkAvailability() {
    if (checkingAvailability || inFlightRef.current || fieldsDisabled) return;

    const nextErrors = validate(values, false);
    if (Object.keys(nextErrors).length > 0) {
      showValidationErrors(nextErrors);
      return;
    }

    const facilityChoice = values.facilityChoice;
    if (!facilityChoice) return;

    setCheckingAvailability(true);
    setAvailability({ status: "checking" });
    try {
      await waitForSyntheticResponse();
      const fixture = getAvailabilityFixture(
        facilityChoice,
        values.requestedDate,
      );
      setAvailability({ status: fixture.outcome, fixture });
    } finally {
      setCheckingAvailability(false);
    }
  }

  async function completeSubmission(
    submittedValues: FacilityAccessValues,
    outcome: FacilityAccessSyntheticOutcome,
  ) {
    try {
      await onSubmitExample({ ...submittedValues }, outcome);
      if (!confirmationReference) {
        throw new Error("Missing synthetic facility-access reference.");
      }
      dispatch({
        type: "succeed",
        confirmationReference,
      });
    } catch {
      const failureClass =
        outcome === "service-unavailable"
          ? "service-unavailable"
          : outcome === "outcome-uncertain"
            ? "outcome-uncertain"
            : "unexpected-client-error";
      dispatch({ type: "fail", failureClass });
    } finally {
      inFlightRef.current = false;
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlightRef.current || terminal || failure || !hasAvailableSelection) {
      return;
    }

    const nextErrors = validate(values, true);
    if (Object.keys(nextErrors).length > 0) {
      showValidationErrors(nextErrors);
      return;
    }

    const submittedValues = { ...values };
    submittedValuesRef.current = submittedValues;
    dispatch({ type: "submit", ...facilityAccessRequestIdentity });
    inFlightRef.current = true;
    void completeSubmission(submittedValues, syntheticOutcome);
  }

  function retry() {
    if (inFlightRef.current || !canRetry) return;
    const submittedValues = submittedValuesRef.current;
    if (!submittedValues) return;

    dispatch({ type: "retry" });
    inFlightRef.current = true;
    void completeSubmission(submittedValues, "success");
  }

  function startAnotherExample() {
    dispatch({ type: "reset" });
    setValues(initialValues);
    setErrors({});
    setAvailability({ status: "idle" });
    setSyntheticOutcome("success");
    submittedValuesRef.current = null;
    focusFacilityAfterResetRef.current = true;
  }

  return (
    <section
      aria-labelledby={headingId}
      className="community-services__facility-access"
      id="community-facility-access"
    >
      <Heading id={headingId} level={headingLevel}>
        Request facility access
      </Heading>
      <p>
        Use fictional details only. This local example never sends a request or
        books access.
      </p>
      <form
        aria-labelledby={headingId}
        className="community-services__request-form"
        id={formId}
        noValidate
        onSubmit={submit}
      >
        <div
          aria-busy={busy || undefined}
          className="community-services__fields"
        >
          <ResponsiveFormGrid>
            <div>
              <Select
                description="Choose a fictional community facility. No real location is shown."
                disabled={fieldsDisabled || checkingAvailability}
                error={errors.facilityChoice}
                id={facilityId}
                label="Community facility"
                onChange={(event) =>
                  update(
                    "facilityChoice",
                    event.currentTarget.value as FacilityChoice,
                  )
                }
                required
                value={values.facilityChoice}
              >
                <option value="">Choose a fictional facility</option>
                {facilityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              {selectedFacility && (
                <p
                  aria-hidden="true"
                  className="community-services__selected-facility"
                >
                  Selected fictional facility: {selectedFacility.label}
                </p>
              )}
            </div>
            <div>
              <TextInput
                description="Use the format YYYY-MM-DD. This is an example date only."
                disabled={fieldsDisabled || checkingAvailability}
                error={errors.requestedDate}
                id={dateId}
                label="Requested access date"
                onChange={(event) =>
                  update("requestedDate", event.currentTarget.value)
                }
                placeholder="2026-04-15"
                required
                value={values.requestedDate}
              />
            </div>
            <div className="community-services__field--wide">
              <TextArea
                description="Fictional purpose only; do not enter personal or sensitive details. At least 10 characters."
                disabled={fieldsDisabled}
                error={errors.visitPurpose}
                id={purposeId}
                label="Purpose of visit"
                minLength={10}
                onChange={(event) =>
                  update("visitPurpose", event.currentTarget.value)
                }
                required
                value={values.visitPurpose}
              />
            </div>
            <div className="community-services__field--wide">
              <Select
                description="Selects a deterministic local result only; no external system is contacted."
                disabled={fieldsDisabled}
                id={outcomeId}
                label="Fictional request result"
                onChange={(event) =>
                  setSyntheticOutcome(
                    event.currentTarget.value as FacilityAccessSyntheticOutcome,
                  )
                }
                value={syntheticOutcome}
              >
                <option value="success">Show confirmed example</option>
                <option value="service-unavailable">
                  Show temporary service failure
                </option>
                <option value="outcome-uncertain">
                  Show uncertain outcome
                </option>
              </Select>
            </div>
          </ResponsiveFormGrid>
        </div>

        {requestState.status === "invalid" && (
          <FormErrorSummary
            errors={[
              ...(errors.facilityChoice
                ? [
                    {
                      fieldId: facilityId,
                      label: "Community facility",
                      message: errors.facilityChoice,
                    },
                  ]
                : []),
              ...(errors.requestedDate
                ? [
                    {
                      fieldId: dateId,
                      label: "Requested access date",
                      message: errors.requestedDate,
                    },
                  ]
                : []),
              ...(errors.visitPurpose
                ? [
                    {
                      fieldId: purposeId,
                      label: "Purpose of visit",
                      message: errors.visitPurpose,
                    },
                  ]
                : []),
            ]}
            heading="Check the facility access request"
            ref={summaryRef}
          />
        )}

        <div className="community-services__actions">
          <ActionButton
            busy={checkingAvailability}
            disabled={fieldsDisabled}
            onClick={() => void checkAvailability()}
          >
            Check sample availability
          </ActionButton>
        </div>

        <div
          aria-label="Sample facility availability"
          className="community-services__availability"
          ref={availabilityRef}
          role="region"
          tabIndex={-1}
        >
          {availability.status === "idle" ? (
            <EmptyState
              description="Choose a fictional facility and date, then check the local sample before preparing the example request. No reservation is made."
              headingLevel={(headingLevel + 1) as 4 | 5}
              title="No sample availability checked"
            />
          ) : availability.status === "unavailable" ? (
            <StatusMessage>
              {availability.fixture.residentMessage}
            </StatusMessage>
          ) : availability.status === "available" ? (
            <StatusMessage tone="success">
              {availability.fixture.residentMessage}
            </StatusMessage>
          ) : null}
          <LoadingIndicator active={checkingAvailability} ariaBusy={false}>
            {checkingAvailability
              ? "Checking fictional sample availability..."
              : ""}
          </LoadingIndicator>
        </div>

        <LoadingIndicator active={busy} ariaBusy={false}>
          {busy ? "Submitting fictional access request..." : ""}
        </LoadingIndicator>

        {failure && (
          <div
            aria-label="Facility access request problem"
            className="community-services__focus-target"
            ref={failureRef}
            role="region"
            tabIndex={-1}
          >
            {canRetry ? (
              <FailureFeedback
                message={failure.residentMessage}
                onRecover={retry}
                recoveryBusy={busy}
                recoveryLabel="Retry the same facility access request"
              />
            ) : (
              <AlertMessage>{failure.residentMessage}</AlertMessage>
            )}
          </div>
        )}

        {hasAvailableSelection && !terminal && !failure && (
          <div className="community-services__actions">
            <ActionButton busy={busy} type="submit">
              Submit facility access request
            </ActionButton>
          </div>
        )}

        {terminal && (
          <div
            aria-label="Facility access request result"
            className="community-services__result community-services__focus-target"
            ref={resultRef}
            role="region"
            tabIndex={-1}
          >
            <StatusMessage tone="success">
              <p>
                {requestState.status === "recovered"
                  ? "The fictional facility access example recovered successfully."
                  : "The fictional facility access example completed successfully."}{" "}
                No access is booked.
              </p>
              <p>
                Fictional reference:{" "}
                <strong>{requestState.confirmationReference}</strong>
              </p>
            </StatusMessage>
            <ActionButton onClick={startAnotherExample}>
              Start another example
            </ActionButton>
          </div>
        )}
      </form>
    </section>
  );
}
