import { useState, type CSSProperties } from "react";
import { civicNestFocusRingTokens } from "@civicnest/design-tokens";
import { Heading, ServiceCard } from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import {
  permitsLoadingDemoFixture,
  permitsSuccessDemoFixture,
  type PermitsDemoFixture,
} from "./demo-fixtures";

type ServiceFocusStyle = CSSProperties & {
  [key: `--cn-${string}`]: string;
};

const focusRingStyle: ServiceFocusStyle = {
  "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
};

interface PermitsModuleProps {
  headingLevel?: 2 | 3;
}

export function PermitsModule({ headingLevel = 2 }: PermitsModuleProps) {
  const [fixture, setFixture] = useState<PermitsDemoFixture>(
    permitsLoadingDemoFixture,
  );

  return (
    <ServiceCard
      title="Permits"
      description={normalizeDisplayText("Example permit appointment options.")}
      headingLevel={headingLevel}
    >
      <section aria-labelledby="permits-options-heading" style={focusRingStyle}>
        <Heading
          id="permits-options-heading"
          level={headingLevel === 2 ? 3 : 4}
        >
          Appointment options
        </Heading>
        <p
          className="service-demo__status service-demo__status--warning"
          role="note"
        >
          Sample options only; no appointment is reserved.
        </p>
        {fixture.status === "loading" ? (
          <p className="service-demo__status" role="status">
            {fixture.message}
          </p>
        ) : (
          <div
            className="service-demo__status service-demo__status--success"
            role="status"
            aria-live="polite"
          >
            <ul>
              {fixture.options.map((option) => (
                <li key={option.label}>
                  <strong>{option.label}</strong>: {option.detail}
                </li>
              ))}
            </ul>
          </div>
        )}
        <button
          className="service-demo__action"
          onClick={() => setFixture(permitsSuccessDemoFixture)}
          type="button"
        >
          {fixture.status === "loading"
            ? "Show sample appointment options"
            : "Refresh sample appointment options"}
        </button>
      </section>
    </ServiceCard>
  );
}
