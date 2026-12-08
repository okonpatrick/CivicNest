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
import { missedBinRequestFixtures } from "./demo-fixtures";

describe("missed-bin fixture states through shared public components", () => {
  it("renders resident-visible empty, draft, invalid, loading, success, failure, and recovered states", async () => {
    const emptyFixture = missedBinRequestFixtures.empty;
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
    cleanup();

    render(
      <TextInput
        label="Fictional collection location"
        description="A non-deliverable example location."
        value={missedBinRequestFixtures.draft.formValues.location}
        readOnly
      />,
    );
    expect(
      screen.getByRole("textbox", { name: "Fictional collection location" }),
    ).toHaveValue("UNIT 0 / IMAGINARY BLOCK");
    expect(
      screen.getByText("A non-deliverable example location."),
    ).toBeInTheDocument();
    cleanup();

    render(
      <>
        <TextInput
          id="fixture-location"
          label="Fictional collection location"
          description="Use a made-up, non-deliverable value."
          error={missedBinRequestFixtures.invalid.validationErrors[0]}
          value=""
          readOnly
        />
        <FormErrorSummary
          heading="Check the example report"
          errors={[
            {
              fieldId: "fixture-location",
              label: "Fictional collection location",
              message: missedBinRequestFixtures.invalid.validationErrors[0],
            },
            {
              fieldId: "fixture-date",
              label: "Missed collection date",
              message: missedBinRequestFixtures.invalid.validationErrors[1],
            },
          ]}
        />
        <TextInput
          id="fixture-date"
          label="Missed collection date"
          value=""
          readOnly
        />
      </>,
    );
    const summary = screen.getByRole("region", {
      name: "Check the example report",
    });
    expect(within(summary).getAllByRole("link")).toHaveLength(2);
    expect(
      screen.getByRole("textbox", { name: "Fictional collection location" }),
    ).toHaveAttribute("aria-invalid", "true");
    expect(summary).toHaveTextContent(
      "Choose a missed collection date in YYYY-MM-DD format.",
    );
    cleanup();

    const loadingFixture = missedBinRequestFixtures.loading;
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
        {missedBinRequestFixtures.success.confirmationDetails?.message}{" "}
        {missedBinRequestFixtures.success.confirmationDetails?.reference}
      </StatusMessage>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
    );
    cleanup();

    const user = userEvent.setup();
    const onRecover = vi.fn();
    render(
      <FailureFeedback
        message={
          missedBinRequestFixtures.failure.state.status === "failure"
            ? missedBinRequestFixtures.failure.state.residentMessage
            : ""
        }
        recoveryLabel="Retry synthetic report"
        onRecover={onRecover}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "temporarily unavailable",
    );
    await user.click(
      screen.getByRole("button", { name: "Retry synthetic report" }),
    );
    expect(onRecover).toHaveBeenCalledOnce();
    cleanup();

    render(
      <StatusMessage tone="success">
        The synthetic report example recovered after one retry.{" "}
        {missedBinRequestFixtures.recovered.confirmationDetails?.reference}
      </StatusMessage>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "recovered after one retry",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
    );
  });
});
