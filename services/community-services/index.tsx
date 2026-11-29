import { useState, type CSSProperties } from "react";
import { civicNestFocusRingTokens } from "@civicnest/design-tokens";
import { Heading, ServiceCard } from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import {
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

  return (
    <ServiceCard
      title="Community services"
      description={normalizeDisplayText("Example community resources.")}
      headingLevel={headingLevel}
    >
      <section
        aria-labelledby="community-services-heading"
        style={focusRingStyle}
      >
        <Heading
          id="community-services-heading"
          level={headingLevel === 2 ? 3 : 4}
        >
          Community resources
        </Heading>
        {fixture.status === "error" ? (
          <p className="service-demo__error" role="alert">
            {fixture.message}
          </p>
        ) : (
          <div
            className="service-demo__status service-demo__status--success"
            role="status"
            aria-live="polite"
          >
            <ul>
              {fixture.services.map((service) => (
                <li key={service.name}>
                  <strong>{service.name}</strong>: {service.summary}
                </li>
              ))}
            </ul>
          </div>
        )}
        <button
          className="service-demo__action"
          onClick={() => setFixture(communityServicesSuccessDemoFixture)}
          type="button"
        >
          {fixture.status === "error"
            ? "Retry sample request"
            : "Refresh community services"}
        </button>
      </section>
    </ServiceCard>
  );
}
