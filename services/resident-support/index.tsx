import { memo, useEffect, useId, useRef, useState } from "react";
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
import { MissedBinReport } from "./MissedBinReport";

type SyntheticOutcome = "success" | "failure";

interface ResidentSupportModuleProps {
  headingLevel?: 2 | 3;
  onSubmitExample?: (topic: string) => Promise<void>;
  onSubmitReport?: (outcome: SyntheticOutcome) => Promise<void>;
}

function submitSyntheticExample(outcome: SyntheticOutcome): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (outcome === "success") {
        resolve();
      } else {
        reject(new Error("Synthetic submission failure."));
      }
    }, 250);
  });
}

function submitSyntheticTopic(topic: string): Promise<void> {
  if (topic.toLowerCase().includes("fail")) {
    return Promise.reject(new Error("Synthetic submission failure."));
  }
  return Promise.resolve();
}

interface SupportTopicsSectionProps {
  id: string;
  headingId: string;
  headingLevel: 3 | 4;
}

const SupportTopicsSection = memo(function SupportTopicsSection({
  id,
  headingId,
  headingLevel,
}: SupportTopicsSectionProps) {
  return (
    <ContentRegion id={id} labelledBy={headingId}>
      <Heading id={headingId} level={headingLevel}>
        Support topics
      </Heading>
      <p>{normalizeDisplayText(residentSupportDemoFixture.summary)}</p>
      <p>{residentSupportDemoFixture.category}</p>
      <ul>
        {residentSupportDemoFixture.topics.map((topicItem) => (
          <li key={topicItem}>{topicItem}</li>
        ))}
      </ul>
    </ContentRegion>
  );
});

export function ResidentSupportModule({
  headingLevel = 2,
  onSubmitExample = submitSyntheticTopic,
  onSubmitReport = submitSyntheticExample,
}: ResidentSupportModuleProps) {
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

  useEffect(() => {
    if (topicSummaryFocusRequest > 0) topicSummaryRef.current?.focus();
    if (topicFocusSuccess) topicResultRef.current?.focus();
  }, [topicSummaryFocusRequest, topicFocusSuccess]);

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
      <SupportTopicsSection
        id={topicsId}
        headingId={topicsHeadingId}
        headingLevel={headingLevel === 2 ? 3 : 4}
      />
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
      <MissedBinReport
        headingLevel={headingLevel === 2 ? 3 : 4}
        onSubmitReport={onSubmitReport}
      />
    </ServiceCard>
  );
}
