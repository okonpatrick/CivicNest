import { useEffect, useId, useRef, useState } from "react";
import {
  ActionButton,
  EmptyState,
  FailureFeedback,
  FormErrorSummary,
  FormField,
  Heading,
  Select,
  ServiceCard,
  SiteNavigation,
  StatusMessage,
  TextArea,
  TextInput,
} from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import {
  communityServicesEmptyDemoFixture,
  communityServicesErrorDemoFixture,
  communityServicesSuccessDemoFixture,
  type CommunityServicesDemoFixture,
} from "./demo-fixtures";

type SyntheticOutcome = "success" | "failure";
type Errors = Partial<Record<"facility" | "date" | "purpose", string>>;

interface CommunityServicesModuleProps {
  headingLevel?: 2 | 3;
  onSubmitExample?: (outcome: SyntheticOutcome) => Promise<void>;
}

async function submitSyntheticExample(outcome: SyntheticOutcome) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (outcome === "failure") throw new Error("Synthetic submission failure.");
}

function isCalendarDate(value: string) {
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) === value
  );
}

export function CommunityServicesModule({
  headingLevel = 2,
  onSubmitExample = submitSyntheticExample,
}: CommunityServicesModuleProps) {
  const resourcesRegionId = useId();
  const resourcesHeadingId = useId();
  const formId = useId();
  const regionRef = useRef<HTMLElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const focusRegionAfterUpdate = useRef(false);
  const [fixture, setFixture] = useState<CommunityServicesDemoFixture>(
    communityServicesErrorDemoFixture,
  );
  const [values, setValues] = useState({
    facility: "",
    date: "",
    purpose: "",
  });
  const [outcome, setOutcome] = useState<SyntheticOutcome>("success");
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<
    "empty" | "submitting" | "success" | "failure"
  >("empty");
  const busy = state === "submitting";

  useEffect(() => {
    if (focusRegionAfterUpdate.current) {
      regionRef.current?.focus();
      focusRegionAfterUpdate.current = false;
    }
    if (Object.keys(errors).length > 0) summaryRef.current?.focus();
    if (state === "success") resultRef.current?.focus();
  }, [fixture, errors, state]);

  const updateFixture = (nextFixture: CommunityServicesDemoFixture) => {
    focusRegionAfterUpdate.current = true;
    setFixture(nextFixture);
  };
  const update = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors({});
    setState("empty");
  };
  const fieldId = (field: string) => `${formId}-${field}`;
  const facilityId = fieldId("facility");
  const dateId = fieldId("date");
  const purposeId = fieldId("purpose");

  async function submit(retry = false) {
    const nextErrors: Errors = {};
    if (!values.facility)
      nextErrors.facility = "Choose a fictional community facility.";
    if (!isCalendarDate(values.date)) {
      nextErrors.date = "Enter a valid access date as YYYY-MM-DD.";
    }
    if (values.purpose.trim().length < 10) {
      nextErrors.purpose =
        "Describe the fictional visit in at least 10 characters.";
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setState("empty");
      return;
    }
    setErrors({});
    setState("submitting");
    try {
      await onSubmitExample(retry ? "success" : outcome);
      setState("success");
    } catch {
      setState("failure");
    }
  }

  return (
    <ServiceCard
      title="Community services"
      description={normalizeDisplayText(
        "Example community resources and facility access requests.",
      )}
      headingLevel={headingLevel}
    >
      <SiteNavigation
        label="Community services sections"
        items={[
          { href: `#${resourcesRegionId}`, label: "Community resources" },
          { href: `#${formId}`, label: "Facility access request" },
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
      <form
        aria-busy={busy}
        aria-label="Facility access request"
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <Heading level={headingLevel === 2 ? 3 : 4}>
          Request facility access
        </Heading>
        <p>
          Use fictional details only. This local example never sends a request.
        </p>
        <FormField>
          <Select
            description="Choose a fictional community facility."
            error={errors.facility}
            id={facilityId}
            label="Community facility"
            disabled={busy}
            onChange={(event) => update("facility", event.currentTarget.value)}
            required
            value={values.facility}
          >
            <option value="">Choose a facility</option>
            <option value="learning-hall">Community learning hall</option>
            <option value="garden-room">Shared garden room</option>
          </Select>
          <TextInput
            description="Use YYYY-MM-DD; this is not a reservation."
            error={errors.date}
            id={dateId}
            label="Requested access date"
            onChange={(event) => update("date", event.currentTarget.value)}
            placeholder="2026-04-15"
            readOnly={busy}
            required
            value={values.date}
          />
          <TextArea
            description="Fictional purpose only; at least 10 characters."
            error={errors.purpose}
            id={purposeId}
            label="Purpose of visit"
            onChange={(event) => update("purpose", event.currentTarget.value)}
            readOnly={busy}
            required
            value={values.purpose}
          />
          <Select
            description="Choose a local response for this demonstration."
            id={fieldId("outcome")}
            label="Synthetic response mode"
            disabled={busy}
            onChange={(event) => {
              setOutcome(
                event.currentTarget.value === "failure" ? "failure" : "success",
              );
              setErrors({});
              setState("empty");
            }}
            value={outcome}
          >
            <option value="success">Show successful response</option>
            <option value="failure">Show failed response</option>
          </Select>
        </FormField>
        {Object.keys(errors).length > 0 && (
          <FormErrorSummary
            errors={[
              ...(errors.facility
                ? [
                    {
                      fieldId: facilityId,
                      label: "Community facility",
                      message: errors.facility,
                    },
                  ]
                : []),
              ...(errors.date
                ? [
                    {
                      fieldId: dateId,
                      label: "Requested access date",
                      message: errors.date,
                    },
                  ]
                : []),
              ...(errors.purpose
                ? [
                    {
                      fieldId: purposeId,
                      label: "Purpose of visit",
                      message: errors.purpose,
                    },
                  ]
                : []),
            ]}
            heading="Check the facility access request"
            ref={summaryRef}
          />
        )}
        {busy && (
          <StatusMessage>Submitting synthetic access request...</StatusMessage>
        )}
        {state === "success" && (
          <div
            aria-label="Facility access request result"
            ref={resultRef}
            role="region"
            tabIndex={-1}
          >
            <StatusMessage tone="success">
              Synthetic facility access request submitted successfully. No
              access is booked.
            </StatusMessage>
          </div>
        )}
        {state === "failure" && (
          <FailureFeedback
            message="The synthetic facility request failed. Retry to show the recovery state."
            onRecover={() => void submit(true)}
            recoveryLabel="Retry facility access request"
          />
        )}
        <ActionButton busy={busy} type="submit">
          Submit facility access request
        </ActionButton>
      </form>
    </ServiceCard>
  );
}
