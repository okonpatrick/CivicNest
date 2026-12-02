import { useEffect, useId, useRef, useState } from "react";
import {
  ActionButton,
  AlertMessage,
  ContentRegion,
  FailureFeedback,
  FormErrorSummary,
  FormField,
  Heading,
  LoadingIndicator,
  RadioGroup,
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
import { normalizeDisplayText } from "@civicnest/utils";
import {
  missedBinCollectionContexts,
  missedBinReportCategories,
  residentSupportDemoFixture,
  type MissedBinConfirmationDetails,
  type MissedBinFormValues,
} from "./demo-fixtures";

type ReportErrors = Partial<
  Record<
    "location" | "collectionDate" | "reportCategory" | "collectionContext" | "optionalDetails",
    string
  >
>;
type SyntheticOutcome = "success" | "failure" | "uncertain";

interface ResidentSupportModuleProps {
  headingLevel?: 2 | 3;
  onSubmitExample?: (topic: string) => Promise<void>;
  onSubmitReport?: (outcome: "success" | "failure") => Promise<void>;
}

function submitSyntheticExample(outcome: SyntheticOutcome): Promise<void> {
  if (outcome === "success") return Promise.resolve();
  return Promise.reject(new Error("Synthetic submission failure."));
}

function submitSyntheticTopic(topic: string): Promise<void> {
  if (topic.toLowerCase().includes("fail")) {
    return Promise.reject(new Error("Synthetic submission failure."));
  }
  return Promise.resolve();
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

const requestIdentity = {
  correlationId: "SYNTHETIC-DEMO-CORRELATION-RESIDENT-0001",
  idempotencyKey: "SYNTHETIC-DEMO-IDEMPOTENCY-RESIDENT-0001",
} as const;

export function ResidentSupportModule({
  headingLevel = 2,
  onSubmitExample = submitSyntheticTopic,
  onSubmitReport = submitSyntheticExample,
}: ResidentSupportModuleProps) {
  const formId = useId();
  const topicsId = useId();
  const topicsHeadingId = useId();
  const topicSearchId = useId();
  const topicFieldId = useId();
  const topicSummaryRef = useRef<HTMLElement>(null);
  const topicResultRef = useRef<HTMLDivElement>(null);
  const topicSubmissionLock = useRef(false);
  const [topic, setTopic] = useState("");
  const [topicError, setTopicError] = useState<string>();
  const [topicState, setTopicState] = useState<
    "idle" | "pending" | "success" | "failure"
  >("idle");
  const [topicFailureVisible, setTopicFailureVisible] = useState(false);
  const [topicSummaryFocusRequest, setTopicSummaryFocusRequest] = useState(0);
  const [topicFocusSuccess, setTopicFocusSuccess] = useState(false);

  const reportHeadingRef = useRef<HTMLDivElement>(null);
  const reportSummaryRef = useRef<HTMLElement>(null);
  const reportResultRef = useRef<HTMLDivElement>(null);
  const reportFailureRef = useRef<HTMLDivElement>(null);
  const reportSubmissionLock = useRef(false);
  const [reportValues, setReportValues] =
    useState<MissedBinFormValues>(blankReport);
  const reportValuesRef = useRef<MissedBinFormValues>(blankReport);
  const [reportErrors, setReportErrors] = useState<ReportErrors>({});
  const [reportState, setReportState] = useState<RequestState>({
    status: "initial",
  });
  const [syntheticOutcome, setSyntheticOutcome] =
    useState<SyntheticOutcome>("success");
  const [confirmation, setConfirmation] =
    useState<MissedBinConfirmationDetails>();
  const [reportSubmitting, setReportSubmitting] = useState(false);

  useEffect(() => {
    if (topicSummaryFocusRequest > 0) topicSummaryRef.current?.focus();
    if (topicFocusSuccess) topicResultRef.current?.focus();
  }, [topicSummaryFocusRequest, topicFocusSuccess]);

  useEffect(() => {
    if (Object.keys(reportErrors).length > 0) {
      reportSummaryRef.current?.focus();
    }
  }, [reportErrors]);

  useEffect(() => {
    if (
      reportState.status === "success" ||
      reportState.status === "recovered"
    ) {
      reportResultRef.current?.focus();
    }
  }, [reportState.status]);

  useEffect(() => {
    if (
      reportState.status === "failure" &&
      reportState.recoveryAction === "contact-service"
    ) {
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
      return transition.state;
    }
    return reportState;
  }

  async function submitTopic(isRetry = false) {
    if (topicSubmissionLock.current) return;
    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      setTopicError("Enter a fictional example topic.");
      setTopicState("idle");
      setTopicFailureVisible(false);
      setTopicSummaryFocusRequest((request) => request + 1);
      return;
    }

    topicSubmissionLock.current = true;
    setTopicFocusSuccess(false);
    setTopicError(undefined);
    setTopicState("pending");
    if (!isRetry) setTopicFailureVisible(false);
    try {
      await onSubmitExample(trimmedTopic);
      setTopicState("success");
      setTopicFailureVisible(false);
      if (isRetry) setTopicFocusSuccess(true);
    } catch {
      setTopicState("failure");
      setTopicFailureVisible(true);
    } finally {
      topicSubmissionLock.current = false;
    }
  }

  function updateReport(field: keyof MissedBinFormValues, value: string) {
    const nextValues = { ...reportValuesRef.current, [field]: value };
    reportValuesRef.current = nextValues;
    setReportValues(nextValues);
  }

  function validateReport(): ReportErrors {
    const nextErrors: ReportErrors = {};
    const values = reportValuesRef.current;
    if (values.location.trim().length < 5) {
      nextErrors.location =
        "Enter a fictional location with at least 5 characters.";
    }
    if (!isCalendarDate(values.collectionDate)) {
      nextErrors.collectionDate =
        "Enter a valid collection date as YYYY-MM-DD.";
    }
    if (!missedBinReportCategories.some((item) => item.value === values.reportCategory)) {
      nextErrors.reportCategory = "Choose a fictional missed-bin category.";
    }
    if (!missedBinCollectionContexts.some((item) => item.value === values.collectionContext)) {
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
      const retryTransition = applyReportTransition({ type: "retry" }, workflowState);
      workflowState = retryTransition;
      if (retryTransition.status !== "submitting") return;
    } else {
      const editTransition = applyReportTransition({ type: "edit" }, workflowState);
      workflowState = editTransition;
      if (
        editTransition.status !== "draft" &&
        editTransition.status !== "invalid"
      ) {
        return;
      }
      const nextErrors = validateReport();
      if (Object.keys(nextErrors).length > 0) {
        setReportErrors(nextErrors);
        workflowState = applyReportTransition(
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
      setReportErrors({});
      const submitting = applyReportTransition(
        {
          type: "submit",
          ...requestIdentity,
        },
        workflowState,
      );
      workflowState = submitting;
      if (submitting.status !== "submitting") return;
    }

    reportSubmissionLock.current = true;
    setReportSubmitting(true);
    try {
      if (isRetry) {
        await onSubmitReport("success");
        const result = applyReportTransition(
          {
            type: "succeed",
            confirmationReference:
              "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
          },
          workflowState,
        );
        workflowState = result;
        if (result.status === "recovered") {
          setConfirmation({
            reference: "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
            message:
              "The synthetic report example recovered after one retry; no municipal service was contacted.",
          });
          reportValuesRef.current = blankReport;
          setReportValues(blankReport);
        } else {
          setConfirmation({
            reference: "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
            message:
              "The synthetic report example recovered after one retry; no municipal service was contacted.",
          });
          reportValuesRef.current = blankReport;
          setReportValues(blankReport);
          setReportState({
            status: "recovered",
            recoveryMethod: "retry",
            ...requestIdentity,
            confirmationReference:
              "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
          });
        }
      } else if (syntheticOutcome === "success") {
        await onSubmitReport("success");
        const result = applyReportTransition(
          {
            type: "succeed",
            confirmationReference:
              "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
          },
          workflowState,
        );
        workflowState = result;
        if (result.status === "success") {
          setConfirmation({
            reference: "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
            message:
              "Synthetic report received for this demonstration; no municipal service was contacted.",
          });
          reportValuesRef.current = blankReport;
          setReportValues(blankReport);
        } else {
          setConfirmation({
            reference: "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
            message:
              "Synthetic report received for this demonstration; no municipal service was contacted.",
          });
          reportValuesRef.current = blankReport;
          setReportValues(blankReport);
          setReportState({
            status: "success",
            ...requestIdentity,
            confirmationReference:
              "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
          });
        }
      } else {
        try {
          await onSubmitReport("failure");
          throw new Error("The demonstration adapter did not simulate failure.");
        } catch {
          workflowState = applyReportTransition(
            {
              type: "fail",
              failureClass:
                syntheticOutcome === "uncertain"
                  ? "outcome-uncertain"
                  : "service-unavailable",
            },
            workflowState,
          );
        }
      }
    } catch {
      workflowState = applyReportTransition(
        {
          type: "fail",
          failureClass: "service-unavailable",
        },
        workflowState,
      );
    } finally {
      setReportSubmitting(false);
      reportSubmissionLock.current = false;
    }
  }

  function startAnotherReport() {
    const reset = applyReportTransition({ type: "reset" });
    if (reset.status === "initial") {
      reportValuesRef.current = blankReport;
      setReportValues(blankReport);
      setReportErrors({});
      setConfirmation(undefined);
      setSyntheticOutcome("success");
      window.requestAnimationFrame(() => reportHeadingRef.current?.focus());
    }
  }

  const fieldId = (field: string) => `${formId}-${field}`;
  const summaryErrors = Object.entries(reportErrors).map(([field, message]) => ({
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
    message: message ?? "",
  }));
  const busy = reportSubmitting || reportState.status === "submitting";
  const terminalFailure =
    reportState.status === "failure" &&
    reportState.recoveryAction === "contact-service";

  return (
    <ServiceCard
      title="Resident support"
      description={normalizeDisplayText(
        "Find general example guidance and report a missed collection.",
      )}
      headingLevel={headingLevel}
    >
      <SiteNavigation
        label="Resident support sections"
        items={[
          { href: `#${topicsId}`, label: "Support topics" },
          { href: `#${topicSearchId}`, label: "Example topic search" },
          { href: "#missed-bin-report", label: "Missed-bin report" },
        ]}
      />
      <ContentRegion id={topicsId} labelledBy={topicsHeadingId}>
        <Heading id={topicsHeadingId} level={headingLevel === 2 ? 3 : 4}>
          Support topics
        </Heading>
        <p>{normalizeDisplayText(residentSupportDemoFixture.summary)}</p>
        <p>{residentSupportDemoFixture.category}</p>
        <ul>
          {residentSupportDemoFixture.topics.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
      </ContentRegion>
      <form
        aria-busy={topicState === "pending"}
        aria-label="Example topic search"
        id={topicSearchId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submitTopic();
        }}
      >
        <TextInput
          description="Use a fictional topic only; this demonstration does not send requests."
          error={topicError}
          id={topicFieldId}
          label="Example topic"
          name="example-topic"
          onChange={(event) => {
            setTopic(event.currentTarget.value);
            setTopicError(undefined);
            setTopicFailureVisible(false);
            setTopicState((current) =>
              current === "success" || current === "failure" ? "idle" : current,
            );
          }}
          required
          readOnly={topicState === "pending"}
          value={topic}
        />
        {topicError ? (
          <FormErrorSummary
            errors={[
              {
                fieldId: topicFieldId,
                label: "Example topic",
                message: topicError,
              },
            ]}
            heading="There is a problem"
            ref={topicSummaryRef}
          />
        ) : null}
        {topicState === "pending" ? (
          <LoadingIndicator>
            Submitting the synthetic example...
          </LoadingIndicator>
        ) : null}
        {topicState === "success" ? (
          <div
            aria-label="Submission result"
            ref={topicResultRef}
            role="region"
            tabIndex={-1}
          >
            <StatusMessage tone="success">
              Your synthetic topic example was submitted successfully.
            </StatusMessage>
          </div>
        ) : null}
        {topicFailureVisible ? (
          <FailureFeedback
            message="The synthetic submission failed. You can edit the topic or retry."
            onRecover={() => void submitTopic(true)}
            recoveryBusy={topicState === "pending"}
            recoveryLabel="Retry synthetic submission"
          />
        ) : null}
        <ActionButton busy={topicState === "pending"} type="submit">
          Submit example topic
        </ActionButton>
      </form>
      <form
        aria-busy={busy}
        aria-label="Missed-bin report"
        id="missed-bin-report"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submitReport();
        }}
      >
        <div ref={reportHeadingRef} tabIndex={-1}>
          <Heading level={headingLevel === 2 ? 3 : 4}>
            Report a missed bin
          </Heading>
        </div>
        <p>
          This is a fictional, explanatory example. It does not contact a
          municipal service or retain resident information.
        </p>
        <p>
          All fields marked (Required) are needed for this synthetic journey.
        </p>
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
              setSyntheticOutcome(
                event.currentTarget.value as SyntheticOutcome,
              );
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
            ref={reportSummaryRef}
          />
        ) : null}
        {busy ? (
          <LoadingIndicator>
            Submitting synthetic report...
          </LoadingIndicator>
        ) : null}
        {(reportState.status === "success" ||
          reportState.status === "recovered") &&
        confirmation ? (
          <div
            aria-label="Missed-bin report result"
            ref={reportResultRef}
            role="region"
            tabIndex={-1}
          >
            <StatusMessage tone="success">
              Synthetic missed-bin report submitted successfully.{" "}
              {confirmation.message} Fictional reference:{" "}
              {confirmation.reference}
              {reportState.status === "recovered"
                ? " Recovery method: retry."
                : ""}
            </StatusMessage>
            <ActionButton
              onClick={startAnotherReport}
              type="button"
            >
              Start another example report
            </ActionButton>
          </div>
        ) : null}
        {reportState.status === "failure" ? (
          <div ref={reportFailureRef} tabIndex={terminalFailure ? -1 : undefined}>
            {reportState.recoveryAction === "retry-same-action" ? (
              <FailureFeedback
                message={`The synthetic report could not be submitted. ${reportState.residentMessage} The entered fictional details are retained.`}
                onRecover={() => void submitReport(true)}
                recoveryBusy={busy}
                recoveryLabel="Retry missed-bin report"
              />
            ) : (
              <AlertMessage>
                {reportState.residentMessage} This is an uncertain example
                outcome; do not submit it again. For a real missed-bin concern,
                use the official local service guidance rather than this
                demonstration.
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
    </ServiceCard>
  );
}
