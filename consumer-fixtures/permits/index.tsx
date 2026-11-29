import { ServiceCard, StatusMessage } from "@civicnest/ui";
import { permitsSuccessDemoFixture } from "@civicnest/permits";
import { normalizeDisplayText } from "@civicnest/utils";

export function PermitsSummary() {
  const message = normalizeDisplayText(
    permitsSuccessDemoFixture.options
      .map((option) => `${option.label}: ${option.detail}`)
      .join(". "),
  );

  return (
    <ServiceCard
      title="Permits"
      description={normalizeDisplayText("Example permit appointment options.")}
    >
      <StatusMessage tone="success">{message}</StatusMessage>
    </ServiceCard>
  );
}
