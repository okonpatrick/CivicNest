import {
  civicNestSemanticTokenTaxonomy,
  type CivicNestSemanticTokenTaxonomyValue,
} from "@civicnest/design-tokens";
import { Checkbox, CheckboxGroup, ServiceCard } from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";

const emphasisColor: CivicNestSemanticTokenTaxonomyValue =
  civicNestSemanticTokenTaxonomy.color.emphasis.primary;

export function CommunityServicesConsumerFixture() {
  return (
    <ServiceCard
      title="Community services example"
      description={normalizeDisplayText(" Example community resources. ")}
    >
      <p style={{ color: emphasisColor }}>Example resources are available.</p>
      <CheckboxGroup
        description="Select any options that apply to the fictional facility."
        label="Facility access options"
        name="facility-access"
        options={[
          { value: "step-free", label: "Step-free entrance" },
          { value: "hearing-loop", label: "Hearing loop" },
        ]}
      />
      <Checkbox
        label="Include this synthetic facility in the example"
        name="include-facility"
      />
    </ServiceCard>
  );
}
