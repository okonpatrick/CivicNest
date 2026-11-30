import { useEffect, useId, useRef, useState } from "react";
import {
  ActionButton,
  ContentRegion,
  FailureFeedback,
  FormErrorSummary,
  Heading,
  LoadingIndicator,
  ServiceCard,
  SiteNavigation,
  StatusMessage,
  TextInput,
} from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import { residentSupportDemoFixture } from "./demo-fixtures";

interface ResidentSupportModuleProps {
  headingLevel?: 2 | 3;
  onSubmitExample?: (topic: string) => Promise<void>;
}

async function submitSyntheticTopic(topic: string): Promise<void> {
  await Promise.resolve();
  if (topic.toLowerCase().includes("fail")) {
    throw new Error("Synthetic submission failure.");
  }
}

export function ResidentSupportModule({
  headingLevel = 2,
  onSubmitExample = submitSyntheticTopic,
}: ResidentSupportModuleProps) {
  const fieldId = useId();
  const topicsRegionId = useId();
  const topicsHeadingId = useId();
  const topicSearchId = useId();
  const summaryRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const submissionLock = useRef(false);
  const [topic, setTopic] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [requestState, setRequestState] = useState<
    "idle" | "pending" | "success" | "failure"
  >("idle");
  const [failureVisible, setFailureVisible] = useState(false);
  const [summaryFocusRequest, setSummaryFocusRequest] = useState(0);
  const [focusSuccess, setFocusSuccess] = useState(false);

  useEffect(() => {
    if (summaryFocusRequest > 0) {
      summaryRef.current?.focus();
    }
  }, [summaryFocusRequest]);

  useEffect(() => {
    if (focusSuccess) {
      resultRef.current?.focus();
    }
  }, [focusSuccess]);

  async function submitTopic(isRetry = false) {
    if (submissionLock.current) {
      return;
    }

    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      setFieldError("Enter a fictional example topic.");
      setRequestState("idle");
      setFailureVisible(false);
      setSummaryFocusRequest((request) => request + 1);
      return;
    }

    submissionLock.current = true;
    setFocusSuccess(false);
    setFieldError(undefined);
    setRequestState("pending");
    if (!isRetry) {
      setFailureVisible(false);
    }

    try {
      await onSubmitExample(trimmedTopic);
      setRequestState("success");
      setFailureVisible(false);
      if (isRetry) {
        setFocusSuccess(true);
      }
    } catch {
      setRequestState("failure");
      setFailureVisible(true);
    } finally {
      submissionLock.current = false;
    }
  }

  return (
    <ServiceCard
      title="Resident support"
      description={normalizeDisplayText("Find general example guidance.")}
      headingLevel={headingLevel}
    >
      <SiteNavigation
        label="Resident support sections"
        items={[
          { href: `#${topicsRegionId}`, label: "Support topics" },
          { href: `#${topicSearchId}`, label: "Example topic search" },
        ]}
      />
      <ContentRegion id={topicsRegionId} labelledBy={topicsHeadingId}>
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
        aria-busy={requestState === "pending"}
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
          error={fieldError}
          id={fieldId}
          label="Example topic"
          name="example-topic"
          onChange={(event) => {
            setTopic(event.currentTarget.value);
            setFieldError(undefined);
            setFailureVisible(false);
            setRequestState((current) =>
              current === "success" || current === "failure" ? "idle" : current,
            );
          }}
          required
          readOnly={requestState === "pending"}
          value={topic}
        />
        {fieldError ? (
          <FormErrorSummary
            errors={[
              {
                fieldId,
                label: "Example topic",
                message: fieldError,
              },
            ]}
            heading="There is a problem"
            ref={summaryRef}
          />
        ) : null}
        {requestState === "pending" ? (
          <LoadingIndicator>
            Submitting the synthetic example...
          </LoadingIndicator>
        ) : null}
        {requestState === "success" ? (
          <div
            aria-label="Submission result"
            ref={resultRef}
            role="region"
            tabIndex={-1}
          >
            <StatusMessage tone="success">
              Your synthetic topic example was submitted successfully.
            </StatusMessage>
          </div>
        ) : null}
        {failureVisible ? (
          <FailureFeedback
            message="The synthetic submission failed. You can edit the topic or retry."
            onRecover={() => void submitTopic(true)}
            recoveryBusy={requestState === "pending"}
            recoveryLabel="Retry synthetic submission"
          />
        ) : null}
        <ActionButton busy={requestState === "pending"} type="submit">
          Submit example topic
        </ActionButton>
      </form>
    </ServiceCard>
  );
}
