import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ActionButton,
  ActionLink,
  AlertMessage,
  EmptyState,
  FailureFeedback,
  LoadingIndicator,
  StatusMessage,
} from "./index";

function BusyActionExample({ onActivate }: { onActivate: () => void }) {
  const [busy, setBusy] = useState(false);

  return (
    <ActionButton
      busy={busy}
      onClick={() => {
        onActivate();
        setBusy(true);
      }}
    >
      Save example
    </ActionButton>
  );
}

describe("action and feedback components", () => {
  it("uses native buttons for actions and links for location changes", async () => {
    const user = userEvent.setup();
    const onActivate = vi.fn();
    const onNavigate = vi.fn();

    render(
      <>
        <ActionButton onClick={onActivate}>Save example</ActionButton>
        <ActionLink href="#example-results" onClick={onNavigate}>
          View example results
        </ActionLink>
      </>,
    );

    await user.tab();
    const button = screen.getByRole("button", { name: "Save example" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onActivate).toHaveBeenCalledTimes(2);

    await user.tab();
    const link = screen.getByRole("link", { name: "View example results" });
    expect(link).toHaveAttribute("href", "#example-results");
    expect(link).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it("prevents repeat activation while a consumer marks an action busy", async () => {
    const user = userEvent.setup();
    const onActivate = vi.fn();
    render(<BusyActionExample onActivate={onActivate} />);

    const button = screen.getByRole("button", { name: "Save example" });
    await user.dblClick(button);

    expect(onActivate).toHaveBeenCalledOnce();
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAccessibleName("Save example");
  });

  it("announces status, alert, and loading messages with readable text", () => {
    render(
      <>
        <StatusMessage tone="success">Example saved.</StatusMessage>
        <AlertMessage>Example could not be saved.</AlertMessage>
        <LoadingIndicator>Loading example results.</LoadingIndicator>
      </>,
    );

    const statuses = screen.getAllByRole("status");
    expect(statuses[0]).toHaveTextContent("Example saved.");
    expect(statuses[0]).toHaveAttribute("aria-atomic", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Example could not be saved.",
    );
    const loading = statuses[1];
    expect(loading).toHaveAttribute("aria-live", "polite");
    expect(loading).toHaveAttribute("aria-busy", "true");
    expect(loading).toHaveAttribute("aria-atomic", "true");
    expect(loading).toHaveTextContent("Loading example results.");
  });

  it("keeps an empty polite status mounted until loading starts", () => {
    const { rerender } = render(
      <LoadingIndicator active={false}>
        Loading example results.
      </LoadingIndicator>,
    );
    const status = screen.getByRole("status");

    expect(status).toHaveClass("cn-loading-indicator--inactive");
    expect(status).toHaveTextContent("");
    expect(status).toHaveAttribute("aria-busy", "true");

    rerender(
      <LoadingIndicator active ariaBusy={false}>
        Loading example results.
      </LoadingIndicator>,
    );

    expect(screen.getByRole("status")).toBe(status);
    expect(status).not.toHaveClass("cn-loading-indicator--inactive");
    expect(status).not.toHaveAttribute("aria-busy");
    expect(status).toHaveTextContent("Loading example results.");
  });

  it("renders a non-live empty state and a consumer-owned recovery action", async () => {
    const user = userEvent.setup();
    const onRecover = vi.fn();

    render(
      <>
        <EmptyState
          description="There are no fictional results to display."
          title="No examples found"
        />
        <FailureFeedback
          message="The fictional request failed."
          onRecover={onRecover}
          recoveryLabel="Retry fictional request"
        />
      </>,
    );

    expect(
      screen.getByRole("region", { name: "No examples found" }),
    ).toHaveTextContent("There are no fictional results to display.");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The fictional request failed.",
    );

    await user.click(
      screen.getByRole("button", { name: "Retry fictional request" }),
    );
    expect(onRecover).toHaveBeenCalledOnce();
  });
});
