import { useId, useState } from "react";
import {
  ActionButton,
  ContentRegion,
  Heading,
  LoadingIndicator,
  ServiceCard,
  SiteNavigation,
  StatusMessage,
} from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import {
  permitsLoadingDemoFixture,
  permitsSuccessDemoFixture,
  type PermitsDemoFixture,
} from "./demo-fixtures";

interface PermitsModuleProps {
  headingLevel?: 2 | 3;
}

export function PermitsModule({ headingLevel = 2 }: PermitsModuleProps) {
  const optionsRegionId = useId();
  const optionsHeadingId = useId();
  const [fixture, setFixture] = useState<PermitsDemoFixture>(
    permitsLoadingDemoFixture,
  );

  return (
    <ServiceCard
      title="Permits"
      description={normalizeDisplayText("Example permit appointment options.")}
      headingLevel={headingLevel}
    >
      <SiteNavigation
        label="Permits sections"
        items={[{ href: `#${optionsRegionId}`, label: "Appointment options" }]}
      />
      <ContentRegion id={optionsRegionId} labelledBy={optionsHeadingId}>
        <Heading id={optionsHeadingId} level={headingLevel === 2 ? 3 : 4}>
          Appointment options
        </Heading>
        <p role="note">Sample options only; no appointment is reserved.</p>
        {fixture.status === "loading" ? (
          <LoadingIndicator>{fixture.message}</LoadingIndicator>
        ) : (
          <StatusMessage tone="success">
            <ul>
              {fixture.options.map((option) => (
                <li key={option.label}>
                  <strong>{option.label}</strong>: {option.detail}
                </li>
              ))}
            </ul>
          </StatusMessage>
        )}
        <ActionButton onClick={() => setFixture(permitsSuccessDemoFixture)}>
          {fixture.status === "loading"
            ? "Show sample appointment options"
            : "Refresh sample appointment options"}
        </ActionButton>
      </ContentRegion>
    </ServiceCard>
  );
}
