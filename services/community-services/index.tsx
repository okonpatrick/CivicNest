import { useEffect, useRef, useState, type CSSProperties } from "react";
import { civicNestFocusRingTokens } from "@civicnest/design-tokens";
import {
  ActionButton,
  EmptyState,
  FailureFeedback,
  Heading,
  ServiceCard,
  StatusMessage,
} from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import {
  communityServicesEmptyDemoFixture,
  communityServicesErrorDemoFixture,
  communityServicesSuccessDemoFixture,
  type CommunityServicesDemoFixture,
} from "./demo-fixtures";

type ServiceFocusStyle = CSSProperties & {
  [key: `--cn-${string}`]: string;
};

const focusRingStyle: ServiceFocusStyle = {
  "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
};

interface CommunityServicesModuleProps {
  headingLevel?: 2 | 3;
}

export function CommunityServicesModule({
  headingLevel = 2,
}: CommunityServicesModuleProps) {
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
      <section
        aria-labelledby="community-services-heading"
        ref={regionRef}
        style={focusRingStyle}
        tabIndex={-1}
      >
        <Heading
          id="community-services-heading"
          level={headingLevel === 2 ? 3 : 4}
        >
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
