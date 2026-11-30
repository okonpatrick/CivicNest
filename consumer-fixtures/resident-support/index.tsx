import { useState } from "react";
import {
  civicNestSemanticTokenTaxonomy,
  type CivicNestSemanticTokenTaxonomyValue,
} from "@civicnest/design-tokens";
import {
  Select,
  ServiceCard,
  TextArea,
  TextInput,
  type ServiceCardProps,
} from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";

const emphasisColor: CivicNestSemanticTokenTaxonomyValue =
  civicNestSemanticTokenTaxonomy.color.emphasis.primary;
const cardProps: ServiceCardProps = {
  title: "Resident support example",
  description: normalizeDisplayText(" General example guidance. "),
};

export function ResidentSupportConsumerFixture() {
  const [requested, setRequested] = useState(false);

  return (
    <ServiceCard {...cardProps}>
      <button onClick={() => setRequested(true)} type="button">
        Show support guidance
      </button>
      <TextInput
        description="Use a fictional location in this consumer fixture."
        label="Service location"
        name="service-location"
      />
      <TextArea
        description="Do not enter personal information in this example."
        label="Request details"
        name="request-details"
      />
      <Select label="Request category" name="request-category">
        <option value="">Choose a synthetic category</option>
        <option value="missed-bin">Missed-bin report</option>
        <option value="streetlight">Streetlight issue</option>
      </Select>
      {requested ? (
        <p role="status" style={{ color: emphasisColor }}>
          Example guidance is ready.
        </p>
      ) : null}
    </ServiceCard>
  );
}
