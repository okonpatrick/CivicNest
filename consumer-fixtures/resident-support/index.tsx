import { useEffect, useId, useRef, useState } from "react";
import {
  civicNestSemanticTokenTaxonomy,
  type CivicNestSemanticTokenTaxonomyValue,
} from "@civicnest/design-tokens";
import {
  ActionButton,
  FormErrorSummary,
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
  const [details, setDetails] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [summaryFocusRequest, setSummaryFocusRequest] = useState(0);
  const fieldId = useId();
  const summaryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (summaryFocusRequest > 0) {
      summaryRef.current?.focus();
    }
  }, [summaryFocusRequest]);

  return (
    <ServiceCard {...cardProps}>
      <button onClick={() => setRequested(true)} type="button">
        Show support guidance
      </button>
      <form
        aria-label="Synthetic request details"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const hasError = !details.trim();
          setInvalid(hasError);
          if (hasError) {
            setSummaryFocusRequest((request) => request + 1);
          }
        }}
      >
        <TextInput
          description="Use a fictional location in this consumer fixture."
          label="Service location"
          name="service-location"
        />
        <TextArea
          description="Do not enter personal information in this example."
          error={invalid ? "Enter fictional request details." : undefined}
          id={fieldId}
          label="Request details"
          name="request-details"
          onChange={(event) => {
            setDetails(event.currentTarget.value);
            setInvalid(false);
          }}
          value={details}
        />
        {invalid ? (
          <FormErrorSummary
            errors={[
              {
                fieldId,
                label: "Request details",
                message: "Enter fictional request details.",
              },
            ]}
            heading="There is a problem"
            ref={summaryRef}
          />
        ) : null}
        <Select label="Request category" name="request-category">
          <option value="">Choose a synthetic category</option>
          <option value="missed-bin">Missed-bin report</option>
          <option value="streetlight">Streetlight issue</option>
        </Select>
        <ActionButton type="submit">Validate synthetic request</ActionButton>
      </form>
      {requested ? (
        <p role="status" style={{ color: emphasisColor }}>
          Example guidance is ready.
        </p>
      ) : null}
    </ServiceCard>
  );
}
