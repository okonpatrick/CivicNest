import { useEffect, useId, useRef, useState } from "react";
import {
  ActionButton,
  EmptyState,
  FailureFeedback,
  Heading,
  ServiceCard,
  SiteNavigation,
  StatusMessage,
} from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import {
  communityServicesEmptyDemoFixture,
  communityServicesErrorDemoFixture,
  communityServicesSuccessDemoFixture,
  type CommunityServicesDemoFixture,
} from "./demo-fixtures";

interface CommunityServicesModuleProps {
  headingLevel?: 2 | 3;
}

export function CommunityServicesModule({
  headingLevel = 2,
}: CommunityServicesModuleProps) {
  const resourcesRegionId = useId();
  const resourcesHeadingId = useId();
  const [fixture, setFixture] = useState<CommunityServicesDemoFixture>(
    communityServicesErrorDemoFixture,
  );
  const regionRef = useRef<HTMLElement>(null);
  const focusRegionAfterUpdate = useRef(false);

  useEffect(() => {
    if (focusRegionAfterUpdate.current) {
      regionRef.current?.focus();
      focusRegionAfterUpdate.current = false;
    }
  }, [fixture]);

  const updateFixture = (nextFixture: CommunityServicesDemoFixture) => {
    focusRegionAfterUpdate.current = true;
    setFixture(nextFixture);
  };

  return (
    <ServiceCard
      title="Community services"
      description={normalizeDisplayText("Example community resources.")}
      headingLevel={headingLevel}
    >
      <SiteNavigation
        label="Community services sections"
        items={[
          { href: `#${resourcesRegionId}`, label: "Community resources" },
        ]}
      />
      <section
        aria-labelledby={resourcesHeadingId}
        id={resourcesRegionId}
        ref={regionRef}
        tabIndex={-1}
      >
        <Heading id={resourcesHeadingId} level={headingLevel === 2 ? 3 : 4}>
          Community resources
        </Heading>
        {fixture.status === "error" ? (
          <FailureFeedback
            message={fixture.message}
            onRecover={() => updateFixture(communityServicesSuccessDemoFixture)}
            recoveryLabel="Retry sample request"
          />
        ) : fixture.status === "empty" ? (
          <EmptyState
            description={fixture.message}
            headingLevel={headingLevel === 2 ? 4 : 5}
            title="No example services found"
          >
            <ActionButton
              onClick={() => updateFixture(communityServicesSuccessDemoFixture)}
            >
              Show sample services
            </ActionButton>
          </EmptyState>
        ) : (
          <>
            <StatusMessage tone="success">
              <ul>
                {fixture.services.map((service) => (
                  <li key={service.name}>
                    <strong>{service.name}</strong>: {service.summary}
                  </li>
                ))}
              </ul>
            </StatusMessage>
            <ActionButton
              onClick={() => updateFixture(communityServicesEmptyDemoFixture)}
            >
              Show no sample results
            </ActionButton>
          </>
        )}
      </section>
    </ServiceCard>
  );
}
