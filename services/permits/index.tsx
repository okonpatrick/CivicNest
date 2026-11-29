import { useState, type CSSProperties } from "react";
import { civicNestFocusRingTokens } from "@civicnest/design-tokens";
import {
  ActionButton,
  Heading,
  LoadingIndicator,
  ServiceCard,
  StatusMessage,
} from "@civicnest/ui";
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
      </section>
    </ServiceCard>
  );
}
