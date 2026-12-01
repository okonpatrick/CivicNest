import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CommunityServicesModule } from "./index";

describe("CommunityServicesModule facility access form", () => {
  it("provides an accessible summary, pending state, success, and failure recovery", async () => {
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
    render(<CommunityServicesModule onSubmitExample={submitExample} />);

    const form = screen.getByRole("form", { name: "Facility access request" });
    const facility = within(form).getByRole("combobox", {
      name: "Community facility",
    });
    const date = within(form).getByRole("textbox", {
      name: "Requested access date",
    });
    const purpose = within(form).getByRole("textbox", {
      name: "Purpose of visit",
    });
    expect(purpose).toHaveAccessibleDescription(/at least 10 characters/);
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );
    const summary = within(form).getByRole("region", {
      name: "Check the facility access request",
    });
    expect(summary).toHaveFocus();
    await user.click(
      within(summary).getByRole("link", {
        name: /Purpose of visit: Describe the fictional visit/,
      }),
    );
    expect(purpose).toHaveFocus();
    expect(purpose).toHaveAttribute("aria-invalid", "true");

    await user.selectOptions(facility, "learning-hall");
    await user.type(date, "2026-02-31");
    await user.type(purpose, "Fictional group meeting");
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );
    expect(
      within(form).getByRole("region", {
        name: "Check the facility access request",
      }),
    ).toHaveTextContent("Enter a valid access date as YYYY-MM-DD.");
    await user.clear(date);
    await user.type(date, "2026-04-15");
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting synthetic access request",
    );
    resolvePending();
    const success = await within(form).findByRole("region", {
      name: "Facility access request result",
    });
    await waitFor(() => expect(success).toHaveFocus());
    expect(within(success).getByRole("status")).toHaveTextContent(
      "Synthetic facility access request submitted successfully. No access is booked.",
    );

    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Synthetic response mode" }),
      "failure",
    );
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );
    expect(await within(form).findByRole("alert")).toHaveTextContent(
      "synthetic facility request failed",
    );
    await user.click(
      within(form).getByRole("button", {
        name: "Retry facility access request",
      }),
    );
    const recoveredResult = within(form).getByRole("region", {
      name: "Facility access request result",
    });
    await waitFor(() => expect(recoveredResult).toHaveFocus());
    expect(within(recoveredResult).getByRole("status")).toHaveTextContent(
      "Synthetic facility access request submitted successfully. No access is booked.",
    );
    expect(submitExample).toHaveBeenCalledTimes(3);
  }, 15000);
});
