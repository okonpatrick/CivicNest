import { useEffect, useId, useRef, useState } from "react";
import {
  ActionButton,
  ContentRegion,
  FailureFeedback,
  FormErrorSummary,
  FormField,
  Heading,
  LoadingIndicator,
  Select,
  ServiceCard,
  SiteNavigation,
  StatusMessage,
  TextInput,
} from "@civicnest/ui";
import { normalizeDisplayText } from "@civicnest/utils";
import {
  permitsLoadingDemoFixture,
  permitsSuccessDemoFixture,
  type PermitsDemoFixture,
} from "./demo-fixtures";

type SyntheticOutcome = "success" | "failure";
type Errors = Partial<Record<"permitType" | "date", string>>;

interface PermitsModuleProps {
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

export function PermitsModule({
  headingLevel = 2,
  onSubmitExample = submitSyntheticExample,
}: PermitsModuleProps) {
  const optionsRegionId = useId();
  const optionsHeadingId = useId();
  const formId = useId();
  const summaryRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [fixture, setFixture] = useState<PermitsDemoFixture>(
    permitsLoadingDemoFixture,
  );
  const [permitType, setPermitType] = useState("");
  const [date, setDate] = useState("");
  const [outcome, setOutcome] = useState<SyntheticOutcome>("success");
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<
    "empty" | "submitting" | "success" | "failure"
  >("empty");
  const busy = state === "submitting";
  const typeId = `${formId}-type`;
  const dateId = `${formId}-date`;

  useEffect(() => {
    if (Object.keys(errors).length > 0) summaryRef.current?.focus();
    if (state === "success") resultRef.current?.focus();
  }, [errors, state]);

  async function submit(retry = false) {
    const nextErrors: Errors = {};
    if (!permitType) nextErrors.permitType = "Choose an example permit.";
    if (!isCalendarDate(date)) {
      nextErrors.date = "Enter a valid appointment date as YYYY-MM-DD.";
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

  function edited() {
    setErrors({});
    setState("empty");
  }

  return (
    <ServiceCard
      title="Permits"
      description={normalizeDisplayText(
        "Example permit appointment options and request workflow.",
      )}
      headingLevel={headingLevel}
    >
      <SiteNavigation
        label="Permits sections"
        items={[
          { href: `#${optionsRegionId}`, label: "Appointment options" },
          { href: `#${formId}`, label: "Request an appointment" },
        ]}
      />
      <ContentRegion id={optionsRegionId} labelledBy={optionsHeadingId}>
        <Heading id={optionsHeadingId} level={headingLevel === 2 ? 3 : 4}>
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
      </ContentRegion>
      <form
        aria-busy={busy}
        aria-label="Permit appointment request"
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <Heading level={headingLevel === 2 ? 3 : 4}>
          Request a permit appointment
        </Heading>
        <p>
          Use fictional choices only. No appointment is reserved or transmitted.
        </p>
        <FormField>
          <Select
            description="Choose one fictional permit category."
            error={errors.permitType}
            id={typeId}
            label="Permit category"
            disabled={busy}
            onChange={(event) => {
              setPermitType(event.currentTarget.value);
              edited();
            }}
            required
            value={permitType}
          >
            <option value="">Choose a category</option>
            <option value="event">Community event</option>
            <option value="street">Temporary street use</option>
          </Select>
          <TextInput
            description="Use YYYY-MM-DD; this does not reserve a real slot."
            error={errors.date}
            id={dateId}
            label="Preferred appointment date"
            onChange={(event) => {
              setDate(event.currentTarget.value);
              edited();
            }}
            placeholder="2026-04-15"
            readOnly={busy}
            required
            value={date}
          />
          <Select
            description="Choose a local response for this demonstration."
            id={`${formId}-outcome`}
            label="Synthetic response mode"
            disabled={busy}
            onChange={(event) => {
              setOutcome(
                event.currentTarget.value === "failure" ? "failure" : "success",
              );
              edited();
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
              ...(errors.permitType
                ? [
                    {
                      fieldId: typeId,
                      label: "Permit category",
                      message: errors.permitType,
                    },
                  ]
                : []),
              ...(errors.date
                ? [
                    {
                      fieldId: dateId,
                      label: "Preferred appointment date",
                      message: errors.date,
                    },
                  ]
                : []),
            ]}
            heading="Check the appointment request"
            ref={summaryRef}
          />
        )}
        {busy && (
          <LoadingIndicator>
            Submitting synthetic appointment request...
          </LoadingIndicator>
        )}
        {state === "success" && (
          <div
            aria-label="Appointment request result"
            ref={resultRef}
            role="region"
            tabIndex={-1}
          >
            <StatusMessage tone="success">
              Synthetic appointment request submitted successfully. No
              appointment is reserved.
            </StatusMessage>
          </div>
        )}
        {state === "failure" && (
          <FailureFeedback
            message="The synthetic appointment request failed. Retry to show the recovery state."
            onRecover={() => void submit(true)}
            recoveryLabel="Retry appointment request"
          />
        )}
        <ActionButton busy={busy} type="submit">
          Submit appointment request
        </ActionButton>
      </form>
    </ServiceCard>
  );
}
