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
import { facilityAccessRequestFixtures } from "./demo-fixtures";

describe("facility access fixture states through shared public components", () => {
  it("renders facility-owned lifecycle, validation, failure, and recovery information", async () => {
    const emptyFixture = facilityAccessRequestFixtures.empty;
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
    expect(emptyFixture.facilityHistory).toEqual([]);
    cleanup();

    render(
      <TextInput
        label="Facility choice"
        description="Choose a fictional facility."
        value={facilityAccessRequestFixtures.draft.requestValues.facilityChoice}
        readOnly
      />,
    );
    expect(
      screen.getByRole("textbox", { name: "Facility choice" }),
    ).toHaveValue("learning-hall");
    cleanup();

    render(
      <>
        <TextInput
          id="facility-choice"
          label="Facility choice"
          error={facilityAccessRequestFixtures.invalid.validationErrors[0]}
          value=""
          readOnly
        />
        <FormErrorSummary
          heading="Check the facility access request"
          errors={facilityAccessRequestFixtures.invalid.validationErrors.map(
            (message, index) => ({
              fieldId:
                index === 0
                  ? "facility-choice"
                  : index === 1
                    ? "facility-date"
                    : "visit-purpose",
              label:
                index === 0
                  ? "Facility choice"
                  : index === 1
                    ? "Requested date"
                    : "Visit purpose",
              message,
            }),
          )}
        />
        <TextInput
          id="facility-date"
          label="Requested date"
          value=""
          readOnly
        />
        <TextInput id="visit-purpose" label="Visit purpose" value="" readOnly />
      </>,
    );
    const summary = screen.getByRole("region", {
      name: "Check the facility access request",
    });
    expect(within(summary).getAllByRole("link")).toHaveLength(3);
    expect(summary).toHaveTextContent(
      "Describe the fictional visit in at least 10 characters.",
    );
    expect(
      screen.getByRole("textbox", { name: "Facility choice" }),
    ).toHaveAttribute("aria-invalid", "true");
    cleanup();

    const loadingFixture = facilityAccessRequestFixtures.loading;
    expect(loadingFixture.state.status).toBe("submitting");
    render(
      <LoadingIndicator>
        {loadingFixture.residentContent.loading}
      </LoadingIndicator>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      loadingFixture.residentContent.loading,
    );
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    cleanup();

    render(
      <StatusMessage tone="success">
        Example facility-access request received.{" "}
        {facilityAccessRequestFixtures.success.confirmationReference}
      </StatusMessage>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "DEMO-ONLY-NOT-A-BOOKING-FACILITY-0001",
    );
    cleanup();

    const user = userEvent.setup();
    const onRecover = vi.fn();
    const failure = facilityAccessRequestFixtures.failure.state;
    render(
      <FailureFeedback
        message={failure.status === "failure" ? failure.residentMessage : ""}
        recoveryLabel="Retry synthetic facility-access request"
        onRecover={onRecover}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "temporarily unavailable",
    );
    await user.click(
      screen.getByRole("button", {
        name: "Retry synthetic facility-access request",
      }),
    );
    expect(onRecover).toHaveBeenCalledOnce();
    cleanup();

    render(
      <StatusMessage tone="success">
        Facility-access request recovered after a synthetic retry.{" "}
        {facilityAccessRequestFixtures.recovered.confirmationReference}
      </StatusMessage>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "recovered after a synthetic retry",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "DEMO-ONLY-NOT-A-BOOKING-FACILITY-0001",
    );
  });
});
