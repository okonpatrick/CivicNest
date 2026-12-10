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
  FacilityAccessRequest,
  type FacilityAccessSubmitExample,
} from "./FacilityAccessRequest";
import {
  communityServicesEmptyDemoFixture,
  communityServicesErrorDemoFixture,
  communityServicesSuccessDemoFixture,
  type CommunityServicesDemoFixture,
} from "./demo-fixtures";

interface CommunityServicesModuleProps {
  headingLevel?: 2 | 3;
  onSubmitExample?: FacilityAccessSubmitExample;
}

export function CommunityServicesModule({
  headingLevel = 2,
  onSubmitExample,
}: CommunityServicesModuleProps) {
  const resourcesRegionId = useId();
  const resourcesHeadingId = useId();
  const regionRef = useRef<HTMLElement>(null);
  const focusRegionAfterUpdate = useRef(false);
  const [fixture, setFixture] = useState<CommunityServicesDemoFixture>(
    communityServicesErrorDemoFixture,
  );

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
      description={normalizeDisplayText(
        "Example community resources and facility access requests.",
      )}
      headingLevel={headingLevel}
      spanFullWidth
    >
      <SiteNavigation
        label="Community services sections"
        items={[
          { href: `#${resourcesRegionId}`, label: "Community resources" },
          {
            href: "#community-facility-access",
            label: "Facility access request",
          },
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
      <FacilityAccessRequest
        headingLevel={headingLevel === 2 ? 3 : 4}
        {...(onSubmitExample ? { onSubmitExample } : {})}
      />
    </ServiceCard>
  );
}
