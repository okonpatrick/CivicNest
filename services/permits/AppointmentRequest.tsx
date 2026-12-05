import {
  type CSSProperties,
  type FormEvent,
  memo,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";
import {
  ActionButton,
  AlertMessage,
  ContentRegion,
  EmptyState,
  FailureFeedback,
  FormErrorSummary,
  FormField,
  Heading,
  LoadingIndicator,
  Select,
  ServiceCard,
  SiteNavigation,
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
  permitsAvailabilityErrorFixture,
  permitsEmptyAvailabilityFixture,
  permitsLoadingDemoFixture,
  permitsSuccessDemoFixture,
  emptyPermitAppointmentValues,
  permitAppointmentCategories,
  permitConfirmationReference,
  permitRequestIdentity,
  type PermitAppointmentValues,
  type PermitAvailabilityFixture,
  type SyntheticRequestOutcome,
} from "./demo-fixtures";

type PermitsStyle = CSSProperties & {
  [key: `--cn-${string}`]: string;
};

const permitsFocusStyle: PermitsStyle = {
  "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
  "--cn-focus-ring-width": civicNestSemanticTokenTaxonomy.focus.ring.width,
  "--cn-focus-ring-offset": civicNestSemanticTokenTaxonomy.focus.ring.offset,
};

type FieldErrors = Partial<Record<"permitCategory" | "preferredDate", string>>;
type AvailabilityOutcome = "available" | "empty";
type SyntheticAdapterResult =
  | { readonly status: "confirmed" }
  | {
      readonly status: "failed";
      readonly failureClass: "service-unavailable" | "outcome-uncertain";
    };

interface PermitsModuleProps {
  headingLevel?: 2 | 3;
  onSubmitExample?: (
    values: PermitAppointmentValues,
    outcome: SyntheticRequestOutcome,
  ) => Promise<SyntheticAdapterResult>;
  onSearchExample?: (
    outcome: AvailabilityOutcome,
  ) => Promise<AvailabilityOutcome>;
}

function submitSyntheticExample(
  _values: PermitAppointmentValues,
  outcome: SyntheticRequestOutcome,
): Promise<SyntheticAdapterResult> {
  if (outcome === "service-unavailable") {
    return Promise.resolve({
      status: "failed",
      failureClass: "service-unavailable",
    });
  }
  if (outcome === "outcome-uncertain") {
    return Promise.resolve({
      status: "failed",
      failureClass: "outcome-uncertain",
    });
  }
  return Promise.resolve({ status: "confirmed" });
}

function searchSyntheticAvailability(
  outcome: AvailabilityOutcome,
): Promise<AvailabilityOutcome> {
  return Promise.resolve(outcome);
}

const PermitAvailability = memo(function PermitAvailability({
  headingLevel,
  onSearchExample,
}: {
  headingLevel: 3 | 4;
  onSearchExample: (
    outcome: AvailabilityOutcome,
  ) => Promise<AvailabilityOutcome>;
}) {
  const componentId = useId();
  const optionsHeadingId = `${componentId}-options-heading`;
  const availabilityOutcomeId = `${componentId}-availability-outcome`;
  const [availabilityOutcome, setAvailabilityOutcome] =
    useState<AvailabilityOutcome>("available");
  const [availability, setAvailability] = useState<PermitAvailabilityFixture>({
    status: "idle",
    message:
      "Search for sample appointment windows to see fictional availability.",
  });

  async function searchAvailability() {
    if (availability.status === "loading") return;
    setAvailability(permitsLoadingDemoFixture);
    try {
      const result = await onSearchExample(availabilityOutcome);
      setAvailability(
        result === "available"
          ? permitsSuccessDemoFixture
          : permitsEmptyAvailabilityFixture,
      );
    } catch {
      setAvailability(permitsAvailabilityErrorFixture);
    }
  }

  return (
    <ContentRegion id="permits-appointments" labelledBy={optionsHeadingId}>
      <Heading id={optionsHeadingId} level={headingLevel}>
        Appointment options
      </Heading>
      <p>
        These examples are fictional. No municipal service is contacted and no
        appointment is reserved.
      </p>
      <Select
        description="Choose which deterministic sample result to display."
        disabled={availability.status === "loading"}
        id={availabilityOutcomeId}
        label="Sample availability result"
        onChange={(event) =>
          setAvailabilityOutcome(
            event.currentTarget.value === "empty" ? "empty" : "available",
          )
        }
        value={availabilityOutcome}
      >
        <option value="available">Show fictional windows</option>
        <option value="empty">Show no sample windows</option>
      </Select>
      <ActionButton
        busy={availability.status === "loading"}
        disabled={availability.status === "loading"}
        onClick={() => void searchAvailability()}
      >
        Search sample availability
      </ActionButton>
      <div
        aria-label="Sample appointment availability"
        className="permits__availability"
        role="region"
      >
        {availability.status === "loading" ? (
          <LoadingIndicator>{availability.message}</LoadingIndicator>
        ) : availability.status === "idle" ? (
          <p>{availability.message}</p>
        ) : availability.status === "empty" ? (
          <EmptyState
            description={availability.message}
            headingLevel={headingLevel === 3 ? 4 : 5}
            title="Sample availability"
          />
        ) : availability.status === "error" ? (
          <AlertMessage>{availability.message}</AlertMessage>
        ) : (
          <StatusMessage tone="success">
            <p>{availability.message}</p>
            <ul>
              {availability.options.map((option) => (
                <li key={option.id}>
                  <strong>{option.label}</strong>: {option.detail}
                </li>
              ))}
            </ul>
          </StatusMessage>
        )}
      </div>
    </ContentRegion>
  );
});

function isCalendarDate(value: string) {
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) === value
  );
}

function getFailureCopy(state: Extract<RequestState, { status: "failure" }>) {
  switch (state.failureClass) {
    case "service-unavailable":
      return state.recoveryAction === "retry-same-action"
        ? "The appointment example is temporarily unavailable. You may retry this same example once."
        : "The appointment example remains unavailable. Contact the service team for help.";
    case "outcome-uncertain":
      return "We could not confirm whether the appointment example completed. Do not submit it again until its status is checked through the service team.";
    case "unexpected-client-error":
      return "We could not complete this appointment example. Contact the service team for help.";
  }
}

const initialState: RequestState = { status: "initial" };
const initialValues: PermitAppointmentValues = emptyPermitAppointmentValues;
const permittedCategoryValues: ReadonlySet<string> = new Set(
  permitAppointmentCategories.map((category) => category.value),
);

export function PermitsModule({
  headingLevel = 2,
  onSubmitExample = submitSyntheticExample,
  onSearchExample = searchSyntheticAvailability,
}: PermitsModuleProps) {
  const componentId = useId();
  const formHeadingId = `${componentId}-form-heading`;
  const formId = `${componentId}-form`;
  const typeId = `${formId}-category`;
  const dateId = `${formId}-date`;
  const noteId = `${formId}-note`;
  const outcomeId = `${formId}-outcome`;
  const requestSummaryRef = useRef<HTMLElement>(null);
  const failureRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const inFlightRef = useRef(false);
  const focusFieldsAfterResetRef = useRef(false);
  const requestStateRef = useRef<RequestState>(initialState);
  const [requestState, setRequestState] = useState<RequestState>(initialState);
  const [values, setValues] = useState<PermitAppointmentValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [syntheticOutcome, setSyntheticOutcome] =
    useState<SyntheticRequestOutcome>("success");
  const internalHeadingLevel: 3 | 4 = headingLevel === 2 ? 3 : 4;
  const busy = requestState.status === "submitting";
  const terminal =
    requestState.status === "success" || requestState.status === "recovered";
  const failure = requestState.status === "failure" ? requestState : undefined;
  const canRetry =
    failure?.failureClass === "service-unavailable" &&
    failure.recoveryAction === "retry-same-action";

  useEffect(() => {
    if (requestState.status === "invalid") requestSummaryRef.current?.focus();
    if (requestState.status === "failure") failureRef.current?.focus();
    if (
      requestState.status === "success" ||
      requestState.status === "recovered"
    )
      resultRef.current?.focus();
    if (focusFieldsAfterResetRef.current && requestState.status === "initial") {
      document.getElementById(typeId)?.focus();
      focusFieldsAfterResetRef.current = false;
    }
  }, [requestState, typeId]);

  function dispatch(event: RequestStateEvent): RequestState {
    const result = transitionRequestState(requestStateRef.current, event);
    if (!result.accepted) {
      throw new Error(`Rejected permits request transition: ${result.reason}`);
    }
    requestStateRef.current = result.state;
    setRequestState(result.state);
    return result.state;
  }

  function validate(
    valuesToValidate: PermitAppointmentValues = values,
  ): FieldErrors {
    const nextErrors: FieldErrors = {};
    if (!permittedCategoryValues.has(valuesToValidate.permitCategory)) {
      nextErrors.permitCategory =
        "Choose one of the listed fictional permit categories.";
    }
    if (!isCalendarDate(valuesToValidate.preferredDate)) {
      nextErrors.preferredDate =
        "Enter a valid preferred appointment date as YYYY-MM-DD.";
    }
    return nextErrors;
  }

  function editValues(update: Partial<PermitAppointmentValues>) {
    const current = requestStateRef.current;
    if (
      current.status === "initial" ||
      current.status === "draft" ||
      current.status === "invalid"
    ) {
      const nextValues = { ...values, ...update };
      setValues(nextValues);

      if (current.status === "invalid") {
        const nextErrors = validate(nextValues);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0) {
          dispatch({ type: "edit" });
        }
      } else {
        if (current.status === "initial") dispatch({ type: "edit" });
        setErrors({});
      }
    }
  }

  async function completeSubmission(
    outcome: SyntheticRequestOutcome,
    requestValues: PermitAppointmentValues,
  ) {
    try {
      const result = await onSubmitExample(requestValues, outcome);
      if (result.status === "confirmed") {
        dispatch({
          type: "succeed",
          confirmationReference: permitConfirmationReference,
        });
      } else {
        dispatch({ type: "fail", failureClass: result.failureClass });
      }
    } catch {
      dispatch({ type: "fail", failureClass: "unexpected-client-error" });
    } finally {
      inFlightRef.current = false;
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlightRef.current || terminal || failure) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const messages = Object.values(nextErrors).filter(
        (message): message is string => Boolean(message),
      );
      dispatch({ type: "validation-failed", errors: messages });
      return;
    }

    if (requestStateRef.current.status === "initial") {
      dispatch({ type: "edit" });
    }
    dispatch({ type: "submit", ...permitRequestIdentity });
    inFlightRef.current = true;
    void completeSubmission(syntheticOutcome, values);
  }

  function retry() {
    if (inFlightRef.current || !canRetry) return;
    dispatch({ type: "retry" });
    inFlightRef.current = true;
    void completeSubmission("success", values);
  }

  function startAnotherExample() {
    dispatch({ type: "reset" });
    setValues(initialValues);
    setErrors({});
    setSyntheticOutcome("success");
    focusFieldsAfterResetRef.current = true;
  }

  return (
    <ServiceCard
      title="Permits"
      description="Explore a fictional appointment-request example. Nothing is reserved or sent."
      headingLevel={headingLevel}
    >
      <SiteNavigation
        label="Permits sections"
        items={[
          {
            href: "#permits-appointments",
            label: "Appointment request",
          },
        ]}
      />
      <PermitAvailability
        headingLevel={internalHeadingLevel}
        onSearchExample={onSearchExample}
      />
      <form
        aria-busy={busy}
        aria-labelledby={formHeadingId}
        className="permits__request-form"
        id={formId}
        noValidate
        onSubmit={submit}
      >
        <Heading id={formHeadingId} level={internalHeadingLevel}>
          Request a permit appointment
        </Heading>
        <p>
          Use only fictional details. A successful demonstration is not an
          appointment booking.
        </p>
        <FormField>
          <Select
            description="Choose one fictional permit category."
            disabled={busy || Boolean(failure) || terminal}
            error={errors.permitCategory}
            id={typeId}
            label="Permit category"
            onChange={(event) =>
              editValues({ permitCategory: event.currentTarget.value })
            }
            required
            value={values.permitCategory}
          >
            <option value="">Choose a category</option>
            {permitAppointmentCategories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </Select>
          <TextInput
            description="Use a real calendar date in YYYY-MM-DD format; this does not reserve a real time."
            disabled={busy || Boolean(failure) || terminal}
            error={errors.preferredDate}
            id={dateId}
            label="Preferred appointment date"
            onChange={(event) =>
              editValues({ preferredDate: event.currentTarget.value })
            }
            placeholder="2026-04-15"
            required
            type="text"
            value={values.preferredDate}
          />
          <TextArea
            description="Optional. Enter fictional details only."
            disabled={busy || Boolean(failure) || terminal}
            id={noteId}
            label="Appointment details"
            onChange={(event) =>
              editValues({ optionalNote: event.currentTarget.value })
            }
            value={values.optionalNote}
          />
          <Select
            description="Choose a deterministic local outcome for this demonstration."
            disabled={busy || Boolean(failure) || terminal}
            id={outcomeId}
            label="Synthetic response mode"
            onChange={(event) =>
              setSyntheticOutcome(
                event.currentTarget.value as SyntheticRequestOutcome,
              )
            }
            value={syntheticOutcome}
          >
            <option value="success">Show confirmed response</option>
            <option value="service-unavailable">
              Show temporary service failure
            </option>
            <option value="outcome-uncertain">Show uncertain outcome</option>
          </Select>
        </FormField>
        {requestState.status === "invalid" && (
          <FormErrorSummary
            errors={[
              ...(errors.permitCategory
                ? [
                    {
                      fieldId: typeId,
                      label: "Permit category",
                      message: errors.permitCategory,
                    },
                  ]
                : []),
              ...(errors.preferredDate
                ? [
                    {
                      fieldId: dateId,
                      label: "Preferred appointment date",
                      message: errors.preferredDate,
                    },
                  ]
                : []),
            ]}
            heading="Check the appointment request"
            ref={requestSummaryRef}
          />
        )}
        {busy && (
          <LoadingIndicator>
            Submitting synthetic appointment request...
          </LoadingIndicator>
        )}
        {failure && (
          <div
            aria-label="Appointment request problem"
            className="permits__focus-target"
            ref={failureRef}
            role="region"
            style={permitsFocusStyle}
            tabIndex={-1}
          >
            {canRetry ? (
              <FailureFeedback
                message={getFailureCopy(failure)}
                onRecover={retry}
                recoveryDisabled={busy}
                recoveryLabel="Retry the same appointment request"
              />
            ) : (
              <AlertMessage>{getFailureCopy(failure)}</AlertMessage>
            )}
          </div>
        )}
        {terminal && (
          <>
            <div
              aria-label="Appointment request result"
              className="permits__focus-target"
              ref={resultRef}
              role="region"
              style={permitsFocusStyle}
              tabIndex={-1}
            >
              <StatusMessage tone="success">
                {requestState.status === "recovered"
                  ? `The synthetic appointment request recovered after ${requestState.recoveryMethod}. No appointment is reserved or sent.`
                  : "Synthetic appointment request confirmed for this demonstration. No appointment is reserved or sent."}
                <p>Example reference: {permitConfirmationReference}</p>
              </StatusMessage>
            </div>
            <ActionButton onClick={startAnotherExample}>
              Start another example
            </ActionButton>
          </>
        )}
        {!busy && !terminal && !failure && (
          <ActionButton busy={busy} type="submit">
            Submit appointment request
          </ActionButton>
        )}
      </form>
    </ServiceCard>
  );
}
