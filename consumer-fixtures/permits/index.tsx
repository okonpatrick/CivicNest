import { RadioGroup, ServiceCard } from "@civicnest/ui";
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
      <p>{message}</p>
      <RadioGroup
        label="Appointment preference"
        name="appointment-preference"
        options={[
          { value: "morning", label: "Morning appointment" },
          { value: "afternoon", label: "Afternoon appointment" },
        ]}
      />
    </ServiceCard>
  );
}
