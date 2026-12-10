import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CommunityServicesModule } from "./index";

async function selectAvailableFacility(
  user: ReturnType<typeof userEvent.setup>,
  form: HTMLElement,
  facility = "learning-hall",
) {
  await user.selectOptions(
    within(form).getByRole("combobox", { name: "Community facility" }),
    facility,
  );
  await user.type(
    within(form).getByRole("textbox", { name: "Requested access date" }),
    "2026-04-15",
  );
  await user.click(
    within(form).getByRole("button", { name: "Check sample availability" }),
  );
  await within(form).findByText(
    /sample access option for this date|not available for your selected date/i,
  );
}

async function enterPurpose(
  user: ReturnType<typeof userEvent.setup>,
  form: HTMLElement,
) {
  await user.type(
    within(form).getByRole("textbox", { name: "Purpose of visit" }),
    "Fictional group meeting",
  );
}

describe("CommunityServicesModule facility access journey", () => {
  it("validates availability and request details, then recovers after correction", async () => {
    const user = userEvent.setup();
    const submitExample = vi.fn().mockResolvedValue(undefined);
    render(<CommunityServicesModule onSubmitExample={submitExample} />);

    const form = screen.getByRole("form", { name: "Request facility access" });
    expect(
      within(form).getByRole("heading", {
        name: "No sample availability checked",
      }),
    ).toBeInTheDocument();
    const purpose = within(form).getByRole("textbox", {
      name: "Purpose of visit",
    });
    expect(purpose).toHaveAccessibleDescription(/do not enter personal/i);

    await user.click(
      within(form).getByRole("button", { name: "Check sample availability" }),
    );
    const selectionErrors = within(form).getByRole("region", {
      name: "Check the facility access request",
    });
    expect(selectionErrors).toHaveFocus();
    expect(selectionErrors).toHaveTextContent(/fictional facilities/);
    expect(selectionErrors).toHaveTextContent(/valid fictional date/);
    expect(within(selectionErrors).getAllByRole("link")).toHaveLength(2);
    expect(submitExample).not.toHaveBeenCalled();

    const facility = within(form).getByRole("combobox", {
      name: "Community facility",
    });
    const date = within(form).getByRole("textbox", {
      name: "Requested access date",
    });
    await user.selectOptions(facility, "learning-hall");
    expect(facility).toHaveFocus();
    expect(selectionErrors).toHaveTextContent(/valid fictional date/);
    expect(selectionErrors).not.toHaveTextContent(
      /choose one of the fictional facilities/i,
    );
    expect(date).toHaveAttribute("aria-invalid", "true");
    await user.type(date, "2026-02-31");
    await user.click(
      within(form).getByRole("button", { name: "Check sample availability" }),
    );
    expect(
      within(form).getByRole("region", {
        name: "Check the facility access request",
      }),
    ).toHaveTextContent("Enter a valid fictional date as YYYY-MM-DD.");
    await user.clear(date);
    await user.type(date, "2026-04-15");
    await user.click(
      within(form).getByRole("button", { name: "Check sample availability" }),
    );
    const availability = within(form).getByRole("region", {
      name: "Sample facility availability",
    });
    expect(within(availability).getByRole("status")).toHaveTextContent(
      "Checking fictional sample availability...",
    );
    expect(within(availability).getByRole("status")).not.toHaveAttribute(
      "aria-busy",
    );
    expect(
      await within(form).findByText(/sample access option for this date/i),
    ).toBeInTheDocument();
    await waitFor(() => expect(availability).toHaveFocus());
    expect(submitExample).not.toHaveBeenCalled();

    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );
    const requestErrors = within(form).getByRole("region", {
      name: "Check the facility access request",
    });
    expect(requestErrors).toHaveTextContent(/at least 10 characters/);
    expect(purpose).toHaveAttribute("aria-invalid", "true");
    await user.type(purpose, "Fictional group meeting");
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );

    const recovered = await within(form).findByRole("region", {
      name: "Facility access request result",
    });
    await waitFor(() => expect(recovered).toHaveFocus());
    expect(within(recovered).getByRole("status")).toHaveTextContent(
      "recovered successfully",
    );
    expect(within(recovered).getByRole("status")).toHaveTextContent(
      "No access is booked",
    );
    expect(submitExample).toHaveBeenCalledOnce();
  }, 15000);

  it("shows the full selected fictional facility name", async () => {
    const user = userEvent.setup();
    render(<CommunityServicesModule />);

    const form = screen.getByRole("form", { name: "Request facility access" });
    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Community facility" }),
      "accessible-meeting-room",
    );

    expect(
      within(form).getByText(
        "Selected fictional facility: Fictional accessible meeting room for community activities",
      ),
    ).toHaveAttribute("aria-hidden", "true");
  });

  it("shows controlled loading and success, then resets to the empty journey", async () => {
    const user = userEvent.setup();
    let resolvePending!: () => void;
    const pending = new Promise<void>((resolve) => {
      resolvePending = resolve;
    });
    const submitExample = vi.fn().mockReturnValue(pending);
    render(<CommunityServicesModule onSubmitExample={submitExample} />);

    const form = screen.getByRole("form", { name: "Request facility access" });
    expect(within(form).getAllByRole("status")).toHaveLength(2);
    await selectAvailableFacility(user, form);
    await enterPurpose(user, form);
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );
    expect(form).not.toHaveAttribute("aria-busy");
    expect(form.querySelector(".community-services__fields")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    const submitButton = within(form).getByRole("button", {
      name: "Submit facility access request",
    });
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveAttribute("aria-busy", "true");
    expect(
      within(form).getByText("Submitting fictional access request..."),
    ).toBeInTheDocument();
    expect(
      within(form)
        .getByText("Submitting fictional access request...")
        .closest('[role="status"]'),
    ).not.toHaveAttribute("aria-busy");
    expect(submitExample).toHaveBeenCalledWith(
      {
        facilityChoice: "learning-hall",
        requestedDate: "2026-04-15",
        visitPurpose: "Fictional group meeting",
      },
      "success",
    );

    resolvePending();
    const result = await within(form).findByRole("region", {
      name: "Facility access request result",
    });
    await waitFor(() => expect(result).toHaveFocus());
    expect(within(result).getByRole("status")).toHaveTextContent(
      "DEMO-ONLY-NOT-A-BOOKING-FACILITY-0001",
    );
    expect(within(result).getByRole("status")).toHaveTextContent(
      "No access is booked",
    );

    await user.click(
      within(result).getByRole("button", { name: "Start another example" }),
    );
    expect(
      within(form).getByRole("combobox", { name: "Community facility" }),
    ).toHaveFocus();
    expect(
      within(form).getByRole("heading", {
        name: "No sample availability checked",
      }),
    ).toBeInTheDocument();
  });

  it("keeps unavailable access editable and never submits that choice", async () => {
    const user = userEvent.setup();
    const submitExample = vi.fn().mockResolvedValue(undefined);
    render(<CommunityServicesModule onSubmitExample={submitExample} />);

    const form = screen.getByRole("form", { name: "Request facility access" });
    await selectAvailableFacility(user, form, "garden-room");
    const availability = within(form).getByRole("region", {
      name: "Sample facility availability",
    });
    expect(availability).toHaveTextContent(
      "This facility is not available for your selected date.",
    );
    await waitFor(() => expect(availability).toHaveFocus());
    expect(availability).toHaveTextContent("Choose another date or facility");
    expect(
      within(form).queryByRole("button", {
        name: "Submit facility access request",
      }),
    ).not.toBeInTheDocument();
    expect(submitExample).not.toHaveBeenCalled();

    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Community facility" }),
      "learning-hall",
    );
    expect(
      within(form).getByRole("heading", {
        name: "No sample availability checked",
      }),
    ).toBeInTheDocument();
    await user.click(
      within(form).getByRole("button", { name: "Check sample availability" }),
    );
    expect(
      await within(form).findByText(/sample access option for this date/i),
    ).toBeInTheDocument();
    await enterPurpose(user, form);
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );
    expect(
      await within(form).findByRole("region", {
        name: "Facility access request result",
      }),
    ).toBeInTheDocument();
    expect(submitExample).toHaveBeenCalledOnce();
  });

  it("retries a temporary failure once with the same values and shows recovery", async () => {
    const user = userEvent.setup();
    const submitExample = vi
      .fn()
      .mockRejectedValueOnce(new Error("synthetic"))
      .mockResolvedValueOnce(undefined);
    render(<CommunityServicesModule onSubmitExample={submitExample} />);

    const form = screen.getByRole("form", { name: "Request facility access" });
    await selectAvailableFacility(user, form);
    await enterPurpose(user, form);
    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Fictional request result" }),
      "service-unavailable",
    );
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );

    const failure = await within(form).findByRole("region", {
      name: "Facility access request problem",
    });
    await waitFor(() => expect(failure).toHaveFocus());
    expect(within(failure).getByRole("alert")).toHaveTextContent(
      "temporarily unavailable",
    );
    const retry = within(failure).getByRole("button", {
      name: "Retry the same facility access request",
    });
    await user.click(retry);

    const recovered = await within(form).findByRole("region", {
      name: "Facility access request result",
    });
    await waitFor(() => expect(recovered).toHaveFocus());
    expect(within(recovered).getByRole("status")).toHaveTextContent(
      "recovered successfully",
    );
    expect(submitExample).toHaveBeenCalledTimes(2);
    expect(submitExample.mock.calls[0]?.[0]).toEqual(
      submitExample.mock.calls[1]?.[0],
    );
    expect(submitExample.mock.calls[0]?.[1]).toBe("service-unavailable");
    expect(submitExample.mock.calls[1]?.[1]).toBe("success");
  });

  it("does not offer a blind retry for an uncertain outcome", async () => {
    const user = userEvent.setup();
    render(<CommunityServicesModule />);

    const form = screen.getByRole("form", { name: "Request facility access" });
    await selectAvailableFacility(user, form);
    await enterPurpose(user, form);
    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Fictional request result" }),
      "outcome-uncertain",
    );
    await user.click(
      within(form).getByRole("button", {
        name: "Submit facility access request",
      }),
    );
    expect(
      within(form).getByText("Submitting fictional access request..."),
    ).toBeInTheDocument();
    expect(
      within(form)
        .getByText("Submitting fictional access request...")
        .closest('[role="status"]'),
    ).not.toHaveAttribute("aria-busy");

    const failure = await within(form).findByRole("region", {
      name: "Facility access request problem",
    });
    expect(within(failure).getByRole("alert")).toHaveTextContent(
      "could not confirm whether this request completed",
    );
    expect(
      within(failure).queryByRole("button", { name: /retry/i }),
    ).not.toBeInTheDocument();
    expect(
      within(form).queryByRole("region", {
        name: "Facility access request result",
      }),
    ).not.toBeInTheDocument();
  });
});
