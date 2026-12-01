import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PermitsModule } from "./index";

describe("PermitsModule", () => {
  it("announces loading and sample success with a refresh control", async () => {
    const user = userEvent.setup();
    render(<PermitsModule />);

    const card = screen.getByRole("article", { name: "Permits" });
    const navigation = within(card).getByRole("navigation", {
      name: "Permits sections",
    });
    const optionsLink = within(navigation).getByRole("link", {
      name: "Appointment options",
    });
    expect(
      document.getElementById(optionsLink.getAttribute("href")!.slice(1)),
    ).toBe(within(card).getByRole("region", { name: "Appointment options" }));
    expect(
      within(card).getByRole("heading", { name: "Appointment options" }),
    ).toBeInTheDocument();
    expect(within(card).getByRole("note")).toHaveTextContent(
      "Sample options only; no appointment is reserved.",
    );
    expect(within(card).getByRole("status")).toHaveTextContent(
      "Loading sample appointment options.",
    );

    const showOptions = within(card).getByRole("button", {
      name: "Show sample appointment options",
    });
    await user.tab();
    expect(optionsLink).toHaveFocus();
    await user.tab();
    expect(showOptions).toHaveFocus();
    await user.keyboard("{Enter}");
    const success = within(card).getByRole("status");
    expect(success).toHaveTextContent("Example option A");
    expect(success).toHaveTextContent("does not reserve an appointment");
    expect(
      within(card).getByRole("button", {
        name: "Refresh sample appointment options",
      }),
    ).toBeEnabled();
  });

  it("validates and exposes pending, success, failure, and retry states for appointments", async () => {
    const user = userEvent.setup();
    let resolvePending!: () => void;
    const pending = new Promise<void>((resolve) => {
      resolvePending = resolve;
    });
    const submitExample = vi
      .fn()
      .mockReturnValueOnce(pending)
      .mockRejectedValueOnce(new Error("synthetic"))
      .mockResolvedValueOnce(undefined);
    render(<PermitsModule onSubmitExample={submitExample} />);

    const form = screen.getByRole("form", {
      name: "Permit appointment request",
    });
    const permitType = within(form).getByRole("combobox", {
      name: "Permit category",
    });
    const date = within(form).getByRole("textbox", {
      name: "Preferred appointment date",
    });
    expect(permitType).toHaveAccessibleDescription(/fictional permit category/);
    await user.click(
      within(form).getByRole("button", { name: "Submit appointment request" }),
    );
    const summary = within(form).getByRole("region", {
      name: "Check the appointment request",
    });
    expect(summary).toHaveFocus();
    await user.click(
      within(summary).getByRole("link", {
        name: /Permit category: Choose an example permit/,
      }),
    );
    expect(permitType).toHaveFocus();
    expect(permitType).toHaveAttribute("aria-invalid", "true");

    await user.selectOptions(permitType, "event");
    await user.type(date, "2026-02-31");
    await user.click(
      within(form).getByRole("button", { name: "Submit appointment request" }),
    );
    expect(
      within(form).getByRole("region", {
        name: "Check the appointment request",
      }),
    ).toHaveTextContent("Enter a valid appointment date as YYYY-MM-DD.");
    await user.clear(date);
    await user.type(date, "2026-04-15");
    await user.click(
      within(form).getByRole("button", { name: "Submit appointment request" }),
    );
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(date).toHaveAttribute("readonly");
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting synthetic appointment request",
    );
    resolvePending();
    const appointmentResult = await within(form).findByRole("region", {
      name: "Appointment request result",
    });
    expect(appointmentResult).toHaveFocus();
    expect(within(appointmentResult).getByRole("status")).toHaveTextContent(
      "Synthetic appointment request submitted successfully. No appointment is reserved.",
    );

    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Synthetic response mode" }),
      "failure",
    );
    await user.click(
      within(form).getByRole("button", { name: "Submit appointment request" }),
    );
    expect(await within(form).findByRole("alert")).toHaveTextContent(
      "synthetic appointment request failed",
    );
    await user.click(
      within(form).getByRole("button", { name: "Retry appointment request" }),
    );
    const recoveredResult = within(form).getByRole("region", {
      name: "Appointment request result",
    });
    expect(recoveredResult).toHaveFocus();
    expect(within(recoveredResult).getByRole("status")).toHaveTextContent(
      "Synthetic appointment request submitted successfully. No appointment is reserved.",
    );
    expect(submitExample).toHaveBeenCalledTimes(3);
  }, 15000);
});
