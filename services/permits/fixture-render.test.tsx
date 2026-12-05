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
import { permitAppointmentRequestFixtures } from "./demo-fixtures.lifecycle";

describe("permit fixture states through shared public components", () => {
  it("renders the appointment-specific lifecycle and recovery information", async () => {
    const emptyFixture = permitAppointmentRequestFixtures.empty;
    expect(emptyFixture.state.status).toBe("initial");
    render(
      <EmptyState
        title={emptyFixture.residentContent.empty.title}
        description={emptyFixture.residentContent.empty.description}
      />,
    );
    expect(
      screen.getByRole("heading", {
        name: emptyFixture.residentContent.empty.title,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(emptyFixture.residentContent.empty.description),
    ).toBeInTheDocument();
    expect(emptyFixture.availableWindows).toEqual([]);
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
    expect(summary).toHaveTextContent(
      "Choose one of the listed fictional permit categories.",
    );
    expect(
      screen.getByRole("textbox", { name: "Permit category" }),
    ).toHaveAttribute("aria-invalid", "true");
    cleanup();

    const loadingFixture = permitAppointmentRequestFixtures.loading;
    expect(loadingFixture.state.status).toBe("submitting");
    render(
      <LoadingIndicator>
        {loadingFixture.residentContent.loading}
      </LoadingIndicator>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      loadingFixture.residentContent.loading,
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
