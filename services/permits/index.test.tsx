import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PermitsModule } from "./index";

async function enterValidRequest(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(
    screen.getByRole("combobox", { name: "Permit category" }),
    "fictional-community-event",
  );
  await user.type(
    screen.getByRole("textbox", { name: "Preferred appointment date" }),
    "2026-04-15",
  );
}

describe("PermitsModule", () => {
  it("searches controlled availability and presents both empty and available examples", async () => {
    const user = userEvent.setup();
    let resolveSearch!: (result: "available" | "empty") => void;
    const pending = new Promise<"available" | "empty">((resolve) => {
      resolveSearch = resolve;
    });
    const searchExample = vi.fn().mockReturnValueOnce(pending);
    render(<PermitsModule onSearchExample={searchExample} />);

    const card = screen.getByRole("article", { name: "Permits" });
    expect(
      within(card).getByRole("heading", { name: "Permits" }),
    ).toBeVisible();
    const navigation = within(card).getByRole("navigation", {
      name: "Permits sections",
    });
    const appointmentLink = within(navigation).getByRole("link", {
      name: "Appointment request",
    });
    expect(appointmentLink).toHaveAttribute("href", "#permits-appointments");
    expect(
      within(card).getByRole("region", {
        name: "Sample appointment availability",
      }),
    ).toHaveTextContent(/Search for sample appointment windows/);
    expect(within(card).getByText(/Nothing is reserved or sent/)).toBeVisible();
    expect(
      within(card).getByRole("heading", { name: "Appointment options" }),
    ).toBeVisible();
    expect(
      within(card).getByRole("heading", {
        name: "Request a permit appointment",
      }),
    ).toBeVisible();

    await user.selectOptions(
      within(card).getByRole("combobox", {
        name: "Sample availability result",
      }),
      "empty",
    );
    await user.click(
      within(card).getByRole("button", { name: "Search sample availability" }),
    );
    expect(await within(card).findByRole("status")).toHaveTextContent(
      "Searching fictional appointment availability",
    );
    resolveSearch("empty");
    expect(
      await within(card).findByRole("heading", {
        name: "Sample availability",
      }),
    ).toBeVisible();
    expect(
      within(card).getByText(/No fictional appointment windows/),
    ).toBeVisible();

    searchExample.mockResolvedValueOnce("available");
    await user.selectOptions(
      within(card).getByRole("combobox", {
        name: "Sample availability result",
      }),
      "available",
    );
    await user.click(
      within(card).getByRole("button", { name: "Search sample availability" }),
    );
    const options = await within(card).findByRole("status");
    expect(options).toHaveTextContent("Example option A");
    expect(options).toHaveTextContent("does not reserve an appointment");
  });

  it("shows a safe availability message when the local search adapter rejects", async () => {
    const user = userEvent.setup();
    const searchExample = vi
      .fn()
      .mockRejectedValue(new Error("internal availability endpoint"));
    render(<PermitsModule onSearchExample={searchExample} />);

    await user.click(
      screen.getByRole("button", { name: "Search sample availability" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sample availability could not be displayed.",
    );
    expect(screen.getByRole("alert")).not.toHaveTextContent(
      /internal availability endpoint/i,
    );
    expect(
      screen.getByRole("button", { name: "Search sample availability" }),
    ).toBeEnabled();
  });

  it("validates, focuses the summary, prevents duplicate submission, and recovers after correction", async () => {
    const user = userEvent.setup();
    let resolvePending!: (result: { status: "confirmed" }) => void;
    const pending = new Promise<{ status: "confirmed" }>((resolve) => {
      resolvePending = resolve;
    });
    const submitExample = vi.fn().mockReturnValue(pending);
    render(<PermitsModule onSubmitExample={submitExample} />);

    const form = screen.getByRole("form", {
      name: "Request a permit appointment",
    });
    const category = within(form).getByRole("combobox", {
      name: "Permit category",
    });
    const date = within(form).getByRole("textbox", {
      name: "Preferred appointment date",
    });
    expect(category).toHaveAccessibleDescription(/fictional permit category/);
    expect(category).toBeRequired();
    expect(date).toBeRequired();

    await user.click(
      within(form).getByRole("button", { name: "Submit appointment request" }),
    );
    const summary = within(form).getByRole("region", {
      name: "Check the appointment request",
    });
    expect(summary).toHaveFocus();
    expect(summary).toHaveTextContent(
      "Choose one of the listed fictional permit categories",
    );
    expect(summary).toHaveTextContent("valid preferred appointment date");
    await user.click(
      within(summary).getByRole("link", {
        name: /Permit category: Choose one of the listed fictional permit categories/,
      }),
    );
    expect(category).toHaveFocus();
    expect(category).toHaveAttribute("aria-invalid", "true");

    const note = within(form).getByRole("textbox", {
      name: "Appointment details",
    });
    await user.type(note, "Only fictional details");
    expect(note).toHaveFocus();
    expect(
      within(form).getByRole("region", {
        name: "Check the appointment request",
      }),
    ).toHaveTextContent("Choose one of the listed fictional permit categories");
    expect(
      within(form).getByRole("region", {
        name: "Check the appointment request",
      }),
    ).toHaveTextContent("valid preferred appointment date");
    expect(within(summary).getAllByRole("link")).toHaveLength(2);
    expect(category).toHaveAccessibleDescription(
      /Choose one fictional permit category.*Choose one of the listed fictional permit categories/,
    );
    expect(date).toHaveAccessibleDescription(
      /Use a real calendar date.*Enter a valid preferred appointment date/,
    );

    await user.selectOptions(category, "fictional-community-event");
    expect(category).toHaveFocus();
    expect(category).not.toHaveAttribute("aria-invalid", "true");
    expect(
      within(form).getByRole("region", {
        name: "Check the appointment request",
      }),
    ).not.toHaveTextContent(
      "Choose one of the listed fictional permit categories",
    );
    expect(within(summary).getAllByRole("link")).toHaveLength(1);
    expect(date).toHaveAttribute("aria-invalid", "true");

    await user.type(date, "2026-02-31");
    await user.click(
      within(form).getByRole("button", { name: "Submit appointment request" }),
    );
    const remainingSummary = within(form).getByRole("region", {
      name: "Check the appointment request",
    });
    expect(remainingSummary).toHaveFocus();
    expect(remainingSummary).toHaveTextContent(
      "Enter a valid preferred appointment date",
    );
    expect(within(remainingSummary).getAllByRole("link")).toHaveLength(1);
    await user.clear(date);
    await user.type(date, "2026-04-15");
    expect(date).toHaveFocus();
    expect(date).not.toHaveAttribute("aria-invalid", "true");
    expect(
      within(form).queryByRole("region", {
        name: "Check the appointment request",
      }),
    ).not.toBeInTheDocument();
    await user.click(
      within(form).getByRole("button", { name: "Submit appointment request" }),
    );
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(date).toBeDisabled();
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting synthetic appointment request",
    );
    fireEvent.submit(form);
    expect(submitExample).toHaveBeenCalledTimes(1);
    expect(submitExample).toHaveBeenCalledWith(
      expect.objectContaining({
        permitCategory: "fictional-community-event",
        preferredDate: "2026-04-15",
      }),
      "success",
    );

    resolvePending({ status: "confirmed" });
    const result = await within(form).findByRole("region", {
      name: "Appointment request result",
    });
    expect(result).toHaveFocus();
    expect(result).toHaveTextContent("recovered after correction");
    expect(result).toHaveTextContent("DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001");
    expect(result).toHaveTextContent("No appointment is reserved or sent");
    await user.click(
      within(form).getByRole("button", { name: "Start another example" }),
    );
    expect(category).toHaveFocus();
    expect(category).toHaveValue("");
    expect(date).toHaveValue("");
  });

  it("ignores repeated submission while the controlled adapter is pending", async () => {
    const user = userEvent.setup();
    let resolvePending!: (result: { status: "confirmed" }) => void;
    const pending = new Promise<{ status: "confirmed" }>((resolve) => {
      resolvePending = resolve;
    });
    const submitExample = vi.fn().mockReturnValue(pending);
    render(<PermitsModule onSubmitExample={submitExample} />);

    await enterValidRequest(user);
    const form = screen.getByRole("form", {
      name: "Request a permit appointment",
    });
    await user.click(
      within(form).getByRole("button", { name: "Submit appointment request" }),
    );

    expect(form).toHaveAttribute("aria-busy", "true");
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting synthetic appointment request",
    );
    expect(
      within(form).queryByRole("region", {
        name: "Appointment request result",
      }),
    ).not.toBeInTheDocument();

    fireEvent.submit(form);
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(submitExample).toHaveBeenCalledTimes(1);

    resolvePending({ status: "confirmed" });
    const result = await within(form).findByRole("region", {
      name: "Appointment request result",
    });
    await waitFor(() => expect(result).toHaveFocus());
    expect(result).toHaveTextContent(
      "Synthetic appointment request confirmed for this demonstration",
    );
  });

  it("rejects a category outside the permits-owned eligibility choices", async () => {
    const user = userEvent.setup();
    const submitExample = vi.fn();
    render(<PermitsModule onSubmitExample={submitExample} />);
    const category = screen.getByRole("combobox", {
      name: "Permit category",
    });

    fireEvent.change(category, { target: { value: "unlisted-category" } });
    await user.type(
      screen.getByRole("textbox", { name: "Preferred appointment date" }),
      "2026-04-15",
    );
    await user.click(
      screen.getByRole("button", { name: "Submit appointment request" }),
    );

    expect(
      screen.getByRole("region", {
        name: "Check the appointment request",
      }),
    ).toHaveTextContent(
      "Choose one of the listed fictional permit categories.",
    );
    expect(submitExample).not.toHaveBeenCalled();
  });

  it("offers one same-request retry after service failure and reports a recovered result", async () => {
    const user = userEvent.setup();
    const submitExample = vi
      .fn()
      .mockResolvedValueOnce({
        status: "failed",
        failureClass: "service-unavailable",
      })
      .mockResolvedValueOnce({ status: "confirmed" });
    render(<PermitsModule onSubmitExample={submitExample} />);

    await enterValidRequest(user);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Synthetic response mode" }),
      "service-unavailable",
    );
    await user.click(
      screen.getByRole("button", { name: "Submit appointment request" }),
    );
    const failure = await screen.findByRole("region", {
      name: "Appointment request problem",
    });
    expect(failure).toHaveFocus();
    expect(failure).toHaveTextContent(/temporarily unavailable/);
    expect(failure).toHaveTextContent(/same example once/);
    expect(failure).not.toHaveTextContent(/DEMO-ONLY-NOT-A-BOOKING/);

    await user.click(
      within(failure).getByRole("button", {
        name: "Retry the same appointment request",
      }),
    );
    const result = await screen.findByRole("region", {
      name: "Appointment request result",
    });
    expect(result).toHaveFocus();
    expect(result).toHaveTextContent("recovered after retry");
    expect(submitExample).toHaveBeenCalledTimes(2);
    expect(submitExample.mock.calls[0]?.[0]).toEqual(
      submitExample.mock.calls[1]?.[0],
    );
    expect(submitExample.mock.calls[1]?.[1]).toBe("success");
  });

  it("uses its local synthetic adapter for deterministic demo failure and retry", async () => {
    const user = userEvent.setup();
    render(<PermitsModule />);

    await enterValidRequest(user);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Synthetic response mode" }),
      "service-unavailable",
    );
    await user.click(
      screen.getByRole("button", { name: "Submit appointment request" }),
    );
    const failure = await screen.findByRole("region", {
      name: "Appointment request problem",
    });
    expect(failure).toHaveTextContent(/temporarily unavailable/);
    expect(
      screen.queryByRole("region", { name: "Appointment request result" }),
    ).not.toBeInTheDocument();

    await user.click(
      within(failure).getByRole("button", {
        name: "Retry the same appointment request",
      }),
    );
    const result = await screen.findByRole("region", {
      name: "Appointment request result",
    });
    expect(result).toHaveTextContent("recovered after retry");
    expect(result).toHaveTextContent("No appointment is reserved or sent");
  });

  it("does not offer another retry after a second service failure", async () => {
    const user = userEvent.setup();
    const submitExample = vi.fn().mockResolvedValue({
      status: "failed",
      failureClass: "service-unavailable",
    });
    render(<PermitsModule onSubmitExample={submitExample} />);

    await enterValidRequest(user);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Synthetic response mode" }),
      "service-unavailable",
    );
    await user.click(
      screen.getByRole("button", { name: "Submit appointment request" }),
    );
    const firstFailure = await screen.findByRole("region", {
      name: "Appointment request problem",
    });
    await user.click(
      within(firstFailure).getByRole("button", {
        name: "Retry the same appointment request",
      }),
    );
    const exhaustedFailure = await screen.findByRole("region", {
      name: "Appointment request problem",
    });
    expect(exhaustedFailure).toHaveFocus();
    expect(exhaustedFailure).toHaveTextContent(
      "The appointment example remains unavailable.",
    );
    expect(
      within(exhaustedFailure).queryByRole("button", { name: /retry/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Appointment request result" }),
    ).not.toBeInTheDocument();
    expect(submitExample).toHaveBeenCalledTimes(2);
  });

  it("does not offer retry or success after a timeout-like uncertain result", async () => {
    const user = userEvent.setup();
    const submitExample = vi.fn().mockResolvedValueOnce({
      status: "failed",
      failureClass: "outcome-uncertain",
    });
    render(<PermitsModule onSubmitExample={submitExample} />);

    await enterValidRequest(user);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Synthetic response mode" }),
      "outcome-uncertain",
    );
    await user.click(
      screen.getByRole("button", { name: "Submit appointment request" }),
    );
    const failure = await screen.findByRole("region", {
      name: "Appointment request problem",
    });
    const form = screen.getByRole("form", {
      name: "Request a permit appointment",
    });
    expect(failure).toHaveFocus();
    expect(failure).toHaveTextContent(/could not confirm whether/i);
    expect(failure).toHaveTextContent(/Do not submit it again/i);
    expect(
      within(failure).queryByRole("button", { name: /retry/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Appointment request result" }),
    ).not.toBeInTheDocument();
    expect(submitExample).toHaveBeenCalledTimes(1);

    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(submitExample).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole("region", { name: "Appointment request result" }),
    ).not.toBeInTheDocument();
  });

  it("maps an unexpected adapter rejection to safe request feedback", async () => {
    const user = userEvent.setup();
    const submitExample = vi
      .fn()
      .mockRejectedValueOnce(new Error("internal endpoint and payload"));
    render(<PermitsModule onSubmitExample={submitExample} />);

    await enterValidRequest(user);
    await user.click(
      screen.getByRole("button", { name: "Submit appointment request" }),
    );
    const failure = await screen.findByRole("region", {
      name: "Appointment request problem",
    });
    const form = screen.getByRole("form", {
      name: "Request a permit appointment",
    });
    expect(failure).toHaveFocus();
    expect(failure).toHaveTextContent(
      "We could not complete this appointment example.",
    );
    expect(failure).not.toHaveTextContent(/internal endpoint|payload/i);
    expect(
      within(failure).queryByRole("button", { name: /retry/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Appointment request result" }),
    ).not.toBeInTheDocument();

    fireEvent.submit(form);
    expect(submitExample).toHaveBeenCalledOnce();
  });
});
