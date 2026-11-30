import { useId, useState } from "react";
import {
  ActionButton,
  AlertMessage,
  ContentRegion,
  Heading,
  ServiceCard,
  SiteNavigation,
  StatusMessage,
} from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import { residentSupportDemoFixture } from "./demo-fixtures";

interface ResidentSupportModuleProps {
  headingLevel?: 2 | 3;
}

export function ResidentSupportModule({
  headingLevel = 2,
}: ResidentSupportModuleProps) {
  const fieldId = useId();
  const errorId = useId();
  const topicsRegionId = useId();
  const topicsHeadingId = useId();
  const topicSearchId = useId();
  const [topic, setTopic] = useState("");
  const [requestState, setRequestState] = useState<
    "idle" | "invalid" | "success"
  >("idle");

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
        aria-label="Example topic search"
        id={topicSearchId}
        onSubmit={(event) => {
          event.preventDefault();
          setRequestState(topic.trim() ? "success" : "invalid");
        }}
      >
        <label htmlFor={fieldId}>Example topic</label>
        <p>
          Use a fictional topic only; this demonstration does not send requests.
        </p>
        <input
          aria-describedby={requestState === "invalid" ? errorId : undefined}
          aria-invalid={requestState === "invalid"}
          id={fieldId}
          onChange={(event) => setTopic(event.currentTarget.value)}
          value={topic}
        />
        {requestState === "invalid" ? (
          <AlertMessage id={errorId}>
            Enter a fictional example topic to continue.
          </AlertMessage>
        ) : null}
        {requestState === "success" ? (
          <StatusMessage tone="success">
            A synthetic topic match is ready to explore.
          </StatusMessage>
        ) : null}
        <ActionButton type="submit">Check example topic</ActionButton>
      </form>
    </ServiceCard>
  );
}
