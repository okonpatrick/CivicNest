import { useEffect, useId, useRef, useState } from "react";
import {
  ActionButton,
  ContentRegion,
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
import { normalizeDisplayText } from "@civicnest/utils";
import { residentSupportDemoFixture } from "./demo-fixtures";

type Errors = Partial<Record<"location" | "collectionDay" | "details", string>>;
type SyntheticOutcome = "success" | "failure";

interface ResidentSupportModuleProps {
  headingLevel?: 2 | 3;
  onSubmitExample?: (topic: string) => Promise<void>;
  onSubmitReport?: (outcome: SyntheticOutcome) => Promise<void>;
}

async function submitSyntheticExample(outcome: SyntheticOutcome) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (outcome === "failure") throw new Error("Synthetic submission failure.");
}

async function submitSyntheticTopic(topic: string) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (topic.toLowerCase().includes("fail")) {
    throw new Error("Synthetic submission failure.");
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
  const summaryRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState({
    location: "",
    collectionDay: "",
    details: "",
  });
  const [outcome, setOutcome] = useState<SyntheticOutcome>("success");
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<
    "empty" | "submitting" | "success" | "failure"
  >("empty");

  useEffect(() => {
    if (topicSummaryFocusRequest > 0) topicSummaryRef.current?.focus();
    if (topicFocusSuccess) topicResultRef.current?.focus();
  }, [topicSummaryFocusRequest, topicFocusSuccess]);

  useEffect(() => {
    if (Object.keys(errors).length > 0) summaryRef.current?.focus();
    if (state === "success") resultRef.current?.focus();
  }, [errors, state]);

  function update(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors({});
    setState("empty");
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

  async function submit(retry = false) {
    const nextErrors: Errors = {};
    if (values.location.trim().length < 5) {
      nextErrors.location =
        "Enter a fictional location with at least 5 characters.";
    }
    if (!isCalendarDate(values.collectionDay)) {
      nextErrors.collectionDay = "Enter a valid collection date as YYYY-MM-DD.";
    }
    if (values.details.trim().length > 240) {
      nextErrors.details =
        "Keep the optional description under 240 characters.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setState("empty");
      return;
    }
    setErrors({});
    setState("submitting");
    try {
      await onSubmitReport(retry ? "success" : outcome);
      setState("success");
    } catch {
      setState("failure");
    }
  }

  const fieldId = (field: string) => `${formId}-${field}`;
  const summaryErrors = Object.entries(errors).map(([field, message]) => ({
    fieldId: fieldId(field),
    label:
      field === "collectionDay"
        ? "Collection date"
        : field === "details"
          ? "Optional details"
          : "Fictional location",
    message: message ?? "",
  }));
  const busy = state === "submitting";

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
          { href: `#${formId}`, label: "Missed-bin report" },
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
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <Heading level={headingLevel === 2 ? 3 : 4}>
          Report a missed bin
        </Heading>
        <p>
          Use fictional details only. This local example never sends a report.
        </p>
        <FormField>
          <TextInput
            description="Use a made-up street label; do not enter a real address."
            error={errors.location}
            id={fieldId("location")}
            label="Fictional collection location"
            maxLength={100}
            onChange={(event) => update("location", event.currentTarget.value)}
            readOnly={busy}
            required
            value={values.location}
          />
          <TextInput
            description="Use the date format YYYY-MM-DD."
            error={errors.collectionDay}
            id={fieldId("collectionDay")}
            label="Missed collection date"
            onChange={(event) =>
              update("collectionDay", event.currentTarget.value)
            }
            placeholder="2026-04-15"
            readOnly={busy}
            required
            value={values.collectionDay}
          />
          <TextArea
            description="Optional; synthetic details only."
            error={errors.details}
            id={fieldId("details")}
            label="Optional details"
            maxLength={240}
            onChange={(event) => update("details", event.currentTarget.value)}
            readOnly={busy}
            value={values.details}
          />
          <Select
            description="Choose a local response for this demonstration."
            label="Synthetic response mode"
            id={fieldId("outcome")}
            disabled={busy}
            onChange={(event) => {
              setOutcome(
                event.currentTarget.value === "failure" ? "failure" : "success",
              );
              setErrors({});
              setState("empty");
            }}
            value={outcome}
          >
            <option value="success">Show successful response</option>
            <option value="failure">Show failed response</option>
          </Select>
        </FormField>
        {summaryErrors.length > 0 && (
          <FormErrorSummary
            errors={summaryErrors}
            heading="Check the missed-bin report"
            ref={summaryRef}
          />
        )}
        {busy && (
          <LoadingIndicator>Submitting synthetic report...</LoadingIndicator>
        )}
        {state === "success" && (
          <div
            aria-label="Missed-bin report result"
            ref={resultRef}
            role="region"
            tabIndex={-1}
          >
            <StatusMessage tone="success">
              Synthetic missed-bin report submitted successfully.
            </StatusMessage>
          </div>
        )}
        {state === "failure" && (
          <FailureFeedback
            message="The synthetic report could not be submitted. Retry to show the recovery state."
            onRecover={() => void submit(true)}
            recoveryLabel="Retry missed-bin report"
          />
        )}
        <ActionButton busy={busy} type="submit">
          Submit missed-bin report
        </ActionButton>
      </form>
    </ServiceCard>
  );
}
