import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  EmptyState,
  FailureFeedback,
  FormErrorSummary,
  LoadingIndicator,
  StatusMessage,
  TextInput,
} from "@civicnest/ui";
import { permitAppointmentRequestFixtures } from "./demo-fixtures";

describe("permit fixture states through shared public components", () => {
  it("renders the appointment-specific lifecycle and recovery information", async () => {
    render(
      <EmptyState
        title="No sample appointment windows"
        description="No fictional appointment options are available."
      />,
    );
    expect(
      screen.getByRole("heading", { name: "No sample appointment windows" }),
    ).toBeInTheDocument();
    expect(permitAppointmentRequestFixtures.empty.availableWindows).toEqual([]);
    cleanup();

    render(
      <TextInput
        label="Permit category"
        description="A fictional appointment category."
        value={
          permitAppointmentRequestFixtures.draft.applicationValues
            .permitCategory
        }
        readOnly
      />,
    );
    expect(
      screen.getByRole("textbox", { name: "Permit category" }),
    ).toHaveValue("fictional-community-event");
    cleanup();

    render(
      <>
        <TextInput
          id="permit-category"
          label="Permit category"
          error={permitAppointmentRequestFixtures.invalid.validationErrors[0]}
          value=""
          readOnly
        />
        <FormErrorSummary
          heading="Check the appointment request"
          errors={permitAppointmentRequestFixtures.invalid.validationErrors.map(
            (message, index) => ({
              fieldId: index === 0 ? "permit-category" : "permit-date",
              label: index === 0 ? "Permit category" : "Preferred date",
              message,
            }),
          )}
        />
        <TextInput id="permit-date" label="Preferred date" value="" readOnly />
      </>,
    );
    const summary = screen.getByRole("region", {
      name: "Check the appointment request",
    });
    expect(within(summary).getAllByRole("link")).toHaveLength(2);
    expect(summary).toHaveTextContent("Choose a fictional permit category.");
    expect(
      screen.getByRole("textbox", { name: "Permit category" }),
    ).toHaveAttribute("aria-invalid", "true");
    cleanup();

    render(
      <LoadingIndicator>
        Loading synthetic permit appointment options...
      </LoadingIndicator>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading synthetic permit appointment options",
    );
    cleanup();

    render(
      <StatusMessage tone="success">
        Example permit appointment request confirmed.{" "}
        {permitAppointmentRequestFixtures.success.confirmationReference}
      </StatusMessage>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001",
    );
    cleanup();

    const user = userEvent.setup();
    const onRecover = vi.fn();
    const failure = permitAppointmentRequestFixtures.failure.state;
    render(
      <FailureFeedback
        message={failure.status === "failure" ? failure.residentMessage : ""}
        recoveryLabel="Retry synthetic appointment request"
        onRecover={onRecover}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "temporarily unavailable",
    );
    await user.click(
      screen.getByRole("button", {
        name: "Retry synthetic appointment request",
      }),
    );
    expect(onRecover).toHaveBeenCalledOnce();
    cleanup();

    render(
      <StatusMessage tone="success">
        Permit request recovered after a synthetic retry.{" "}
        {permitAppointmentRequestFixtures.recovered.confirmationReference}
      </StatusMessage>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "recovered after a synthetic retry",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001",
    );
  });
});
