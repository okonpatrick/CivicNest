import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";
import {
  ActionButton,
  AlertMessage,
  FailureFeedback,
  FormErrorSummary,
  FormField,
  Heading,
  LoadingIndicator,
  RadioGroup,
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
  missedBinCollectionContexts,
  missedBinConfirmationReference,
  missedBinReportCategories,
  missedBinRequestIdentity,
  type MissedBinConfirmationDetails,
  type MissedBinFormValues,
} from "./demo-fixtures";

type ReportStyle = CSSProperties & {
  [key: `--cn-${string}`]: string;
};

const reportFocusStyle: ReportStyle = {
  "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
  "--cn-focus-ring-width": civicNestSemanticTokenTaxonomy.focus.ring.width,
  "--cn-focus-ring-offset": civicNestSemanticTokenTaxonomy.focus.ring.offset,
};

type ReportErrors = Partial<
  Record<
    | "location"
    | "collectionDate"
    | "reportCategory"
    | "collectionContext"
    | "optionalDetails",
    string
  >
>;
type SyntheticOutcome = "success" | "failure" | "uncertain";

interface MissedBinReportProps {
  headingLevel: 3 | 4;
  onSubmitReport: (outcome: "success" | "failure") => Promise<void>;
}

function isCalendarDate(value: string) {
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) === value
  );
}

const blankReport: MissedBinFormValues = {
  location: "",
  collectionDate: "",
  reportCategory: "",
  collectionContext: "",
  optionalDetails: "",
};

export function MissedBinReport({
  headingLevel,
  onSubmitReport,
}: MissedBinReportProps) {
  const formId = useId();
  const reportHeadingRef = useRef<HTMLDivElement>(null);
  const reportSummaryRef = useRef<HTMLElement>(null);
  const reportResultRef = useRef<HTMLDivElement>(null);
  const reportFailureRef = useRef<HTMLDivElement>(null);
  const reportSubmissionLock = useRef(false);
  const reportValuesRef = useRef<MissedBinFormValues>(blankReport);
  const [reportValues, setReportValues] =
    useState<MissedBinFormValues>(blankReport);
  const [reportErrors, setReportErrors] = useState<ReportErrors>({});
  const [reportValidationAttempted, setReportValidationAttempted] =
    useState(false);
  const [summaryFocusRequest, setSummaryFocusRequest] = useState(0);
  const [transitionError, setTransitionError] = useState(false);
  const [reportState, setReportState] = useState<RequestState>({
    status: "initial",
  });
  const [syntheticOutcome, setSyntheticOutcome] =
    useState<SyntheticOutcome>("success");
  const [confirmation, setConfirmation] =
    useState<MissedBinConfirmationDetails>();

  useEffect(() => {
    if (summaryFocusRequest > 0) reportSummaryRef.current?.focus();
  }, [summaryFocusRequest]);

  useEffect(() => {
    if (
      reportState.status === "success" ||
      reportState.status === "recovered"
    ) {
      reportResultRef.current?.focus();
    }
  }, [reportState.status]);

  useEffect(() => {
    if (reportState.status === "failure") {
      reportFailureRef.current?.focus();
    }
  }, [reportState]);

  function applyReportTransition(
    event: RequestStateEvent,
    baseState: RequestState = reportState,
  ): RequestState {
    const transition = transitionRequestState(baseState, event);
    if (transition.accepted) {
      setReportState(transition.state);
      setTransitionError(false);
    } else {
      setTransitionError(true);
    }
    return transition.state;
  }

  function updateReport(field: keyof MissedBinFormValues, value: string) {
    const nextValues = { ...reportValuesRef.current, [field]: value };
    reportValuesRef.current = nextValues;
    setReportValues(nextValues);
    if (reportValidationAttempted) {
      setReportErrors(validateReport(nextValues));
    }
    applyReportTransition({ type: "edit" });
  }

  function validateReport(
    values: MissedBinFormValues = reportValuesRef.current,
  ): ReportErrors {
    const nextErrors: ReportErrors = {};
    if (values.location.trim().length < 5) {
      nextErrors.location =
        "Enter a fictional location with at least 5 characters.";
    }
    if (!isCalendarDate(values.collectionDate)) {
      nextErrors.collectionDate =
        "Enter a valid collection date as YYYY-MM-DD.";
    }
    if (
      !missedBinReportCategories.some(
        (item) => item.value === values.reportCategory,
      )
    ) {
      nextErrors.reportCategory = "Choose a fictional missed-bin category.";
    }
    if (
      !missedBinCollectionContexts.some(
        (item) => item.value === values.collectionContext,
      )
    ) {
      nextErrors.collectionContext = "Choose a fictional collection context.";
    }
    if ((values.optionalDetails ?? "").trim().length > 240) {
      nextErrors.optionalDetails =
        "Keep the optional description under 240 characters.";
    }
    return nextErrors;
  }

  async function submitReport(isRetry = false) {
    if (reportSubmissionLock.current) return;

    let workflowState = reportState;
    if (isRetry) {
      workflowState = applyReportTransition({ type: "retry" }, workflowState);
      if (workflowState.status !== "submitting") return;
    } else {
      workflowState = applyReportTransition({ type: "edit" }, workflowState);
      if (
        workflowState.status !== "draft" &&
        workflowState.status !== "invalid"
      ) {
        return;
      }

      const nextErrors = validateReport();
      if (Object.keys(nextErrors).length > 0) {
        setReportValidationAttempted(true);
        setReportErrors(nextErrors);
        setSummaryFocusRequest((request) => request + 1);
        applyReportTransition(
          {
            type: "validation-failed",
            errors: Object.values(nextErrors).filter(
              (message): message is string => Boolean(message),
            ),
          },
          workflowState,
        );
        return;
      }

      setReportValidationAttempted(false);
      setReportErrors({});
      workflowState = applyReportTransition(
        { type: "submit", ...missedBinRequestIdentity },
        workflowState,
      );
      if (workflowState.status !== "submitting") return;
    }

    reportSubmissionLock.current = true;
    try {
      if (isRetry || syntheticOutcome === "success") {
        try {
          await onSubmitReport("success");
        } catch {
          applyReportTransition(
            { type: "fail", failureClass: "service-unavailable" },
            workflowState,
          );
          return;
        }
        const result = applyReportTransition(
          {
            type: "succeed",
            confirmationReference: missedBinConfirmationReference,
          },
          workflowState,
        );
        if (result.status !== "success" && result.status !== "recovered") {
          return;
        }
        setConfirmation({
          reference: missedBinConfirmationReference,
          message:
            result.status === "recovered" && result.recoveryMethod === "retry"
              ? "The synthetic report example recovered after one retry; no municipal service was contacted."
              : result.status === "recovered"
                ? "The synthetic report example was received after correcting the report; no municipal service was contacted."
                : "Synthetic report received for this demonstration; no municipal service was contacted.",
        });
        reportValuesRef.current = blankReport;
        setReportValues(blankReport);
      } else {
        try {
          await onSubmitReport("failure");
        } catch {
          // A rejected synthetic adapter is the controlled demonstration failure.
        }
        const failed = applyReportTransition(
          {
            type: "fail",
            failureClass:
              syntheticOutcome === "uncertain"
                ? "outcome-uncertain"
                : "service-unavailable",
          },
          workflowState,
        );
        if (failed.status !== "failure") {
          return;
        }
      }
    } finally {
      reportSubmissionLock.current = false;
    }
  }

  function startAnotherReport() {
    const reset = applyReportTransition({ type: "reset" });
    if (reset.status === "initial") {
      reportValuesRef.current = blankReport;
      setReportValues(blankReport);
      setReportErrors({});
      setReportValidationAttempted(false);
      setConfirmation(undefined);
      setSyntheticOutcome("success");
      window.requestAnimationFrame(() => reportHeadingRef.current?.focus());
    }
  }

  const fieldId = (field: string) => `${formId}-${field}`;
  const summaryErrors = Object.entries(reportErrors)
    .filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string" && entry[1].trim().length > 0,
    )
    .map(([field, message]) => ({
      fieldId: fieldId(field),
      label:
        field === "collectionDate"
          ? "Missed collection date"
          : field === "reportCategory"
            ? "Synthetic report category"
            : field === "collectionContext"
              ? "Collection context"
              : field === "optionalDetails"
                ? "Optional details"
                : "Fictional location",
      message,
    }));
  const busy = reportState.status === "submitting";

  return (
    <form
      aria-busy={busy}
      aria-label="Missed-bin report"
      className="missed-bin-report"
      id="missed-bin-report"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submitReport();
      }}
      style={reportFocusStyle}
    >
      <div
        className="missed-bin-report__focus-target"
        ref={reportHeadingRef}
        tabIndex={-1}
      >
        <Heading level={headingLevel}>Report a missed bin</Heading>
      </div>
      <p>
        This is a fictional, explanatory example. It does not contact a
        municipal service or retain resident information.
      </p>
      <p>All fields marked (Required) are needed for this synthetic journey.</p>
      <FormField>
        <TextInput
          description="Use a made-up street label; do not enter a real address."
          error={reportErrors.location}
          id={fieldId("location")}
          label="Fictional collection location"
          maxLength={100}
          onChange={(event) =>
            updateReport("location", event.currentTarget.value)
          }
          readOnly={busy || reportState.status === "failure"}
          required
          value={reportValues.location}
        />
        <TextInput
          description="Use the date format YYYY-MM-DD."
          error={reportErrors.collectionDate}
          id={fieldId("collectionDate")}
          label="Missed collection date"
          onChange={(event) =>
            updateReport("collectionDate", event.currentTarget.value)
          }
          placeholder="2026-04-15"
          readOnly={busy || reportState.status === "failure"}
          required
          value={reportValues.collectionDate}
        />
        <RadioGroup
          description="Choose one synthetic collection type."
          disabled={busy || reportState.status === "failure"}
          error={reportErrors.reportCategory}
          id={fieldId("reportCategory")}
          label="Synthetic report category"
          name={`${formId}-report-category`}
          onChange={(value) => updateReport("reportCategory", value)}
          options={missedBinReportCategories.map(({ value, label }) => ({
            value,
            label,
          }))}
          required
          value={reportValues.reportCategory}
        />
        <RadioGroup
          description="Choose one fictional context."
          disabled={busy || reportState.status === "failure"}
          error={reportErrors.collectionContext}
          id={fieldId("collectionContext")}
          label="Collection context"
          name={`${formId}-collection-context`}
          onChange={(value) => updateReport("collectionContext", value)}
          options={missedBinCollectionContexts.map(({ value, label }) => ({
            value,
            label,
          }))}
          required
          value={reportValues.collectionContext}
        />
        <TextArea
          description="Optional; synthetic details only. Maximum 240 characters."
          error={reportErrors.optionalDetails}
          id={fieldId("optionalDetails")}
          label="Optional details"
          maxLength={240}
          onChange={(event) =>
            updateReport("optionalDetails", event.currentTarget.value)
          }
          readOnly={busy || reportState.status === "failure"}
          value={reportValues.optionalDetails ?? ""}
        />
        <Select
          description="Choose a local outcome for this demonstration."
          disabled={busy || reportState.status === "failure"}
          label="Synthetic response mode"
          id={fieldId("outcome")}
          onChange={(event) => {
            setSyntheticOutcome(event.currentTarget.value as SyntheticOutcome);
          }}
          value={syntheticOutcome}
        >
          <option value="success">Show successful response</option>
          <option value="failure">Show failed response</option>
          <option value="uncertain">Show uncertain outcome</option>
        </Select>
      </FormField>
      {summaryErrors.length > 0 ? (
        <FormErrorSummary
          errors={summaryErrors}
          heading="Check the missed-bin report"
          headingLevel={headingLevel === 3 ? 4 : 5}
          ref={reportSummaryRef}
        />
      ) : null}
      {transitionError ? (
        <AlertMessage>
          The synthetic report could not continue through its expected steps.
          Start another example report or correct the report details.
        </AlertMessage>
      ) : null}
      {busy ? (
        <LoadingIndicator>Submitting synthetic report...</LoadingIndicator>
      ) : null}
      {(reportState.status === "success" ||
        reportState.status === "recovered") &&
      confirmation ? (
        <div
          aria-label="Missed-bin report result"
          className="missed-bin-report__focus-target"
          ref={reportResultRef}
          role="region"
          tabIndex={-1}
        >
          <StatusMessage tone="success">
            Synthetic missed-bin report submitted successfully.{" "}
            {confirmation.message} Fictional reference: {confirmation.reference}
            {reportState.status === "recovered"
              ? ` Recovery method: ${reportState.recoveryMethod}.`
              : ""}
          </StatusMessage>
          <ActionButton onClick={startAnotherReport} type="button">
            Start another example report
          </ActionButton>
        </div>
      ) : null}
      {reportState.status === "failure" ? (
        <div
          aria-label="Missed-bin report failure"
          className="missed-bin-report__focus-target"
          ref={reportFailureRef}
          role="region"
          tabIndex={-1}
        >
          {reportState.recoveryAction === "retry-same-action" ? (
            <FailureFeedback
              message={`The synthetic report could not be submitted. ${reportState.residentMessage} The entered fictional details are retained.`}
              onRecover={() => void submitReport(true)}
              recoveryLabel="Retry missed-bin report"
            />
          ) : (
            <AlertMessage>
              {reportState.residentMessage}{" "}
              {reportState.failureClass === "outcome-uncertain"
                ? "This is an uncertain example outcome; do not submit it again."
                : reportState.failureClass === "service-unavailable"
                  ? "The allowed retry has been used; do not submit this example again."
                  : "Do not submit this example again; contact the service team for help."}{" "}
              For a real missed-bin concern, use the official local service
              guidance rather than this demonstration.
            </AlertMessage>
          )}
        </div>
      ) : null}
      {reportState.status !== "success" &&
      reportState.status !== "recovered" &&
      reportState.status !== "failure" ? (
        <ActionButton busy={busy} type="submit">
          Submit missed-bin report
        </ActionButton>
      ) : null}
    </form>
  );
}
