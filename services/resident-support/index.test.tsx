import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ResidentSupportModule } from "./index";

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("ResidentSupportModule", () => {
  it("exposes labelled navigation, report instructions, and named required fields", () => {
    render(<ResidentSupportModule />);

    const navigation = screen.getByRole("navigation", {
      name: "Resident support sections",
    });
    expect(
      within(navigation).getByRole("link", { name: "Missed-bin report" }),
    ).toHaveAttribute("href", "#missed-bin-report");

    const form = screen.getByRole("form", { name: "Missed-bin report" });
    expect(
      within(form).getByRole("heading", {
        level: 3,
        name: "Report a missed bin",
      }),
    ).toBeInTheDocument();
    expect(form).toHaveTextContent(
      "This is a fictional, explanatory example. It does not contact a municipal service or retain resident information.",
    );
    expect(form).toHaveTextContent(
      "All fields marked (Required) are needed for this synthetic journey.",
    );

    expect(
      within(form).getByRole("textbox", {
        name: "Fictional collection location",
      }),
    ).toBeRequired();
    expect(
      within(form).getByRole("textbox", { name: "Missed collection date" }),
    ).toBeRequired();
    expect(
      within(form).getByRole("radio", {
        name: "Household collection missed on the fictional scheduled day",
      }),
    ).toBeRequired();
    expect(
      within(form).getByRole("radio", {
        name: "The fictional collection day passed",
      }),
    ).toBeRequired();
    expect(
      within(form).getByRole("textbox", { name: "Optional details" }),
    ).not.toBeRequired();
    expect(
      within(form).getByRole("combobox", { name: "Synthetic response mode" }),
    ).toHaveAccessibleDescription(/local outcome for this demonstration/);
  });

  it("preserves topic search validation, labelled navigation, and successful submission", async () => {
    const user = userEvent.setup();
    render(<ResidentSupportModule />);

    const navigation = screen.getByRole("navigation", {
      name: "Resident support sections",
    });
    const topicLink = within(navigation).getByRole("link", {
      name: "Example topic search",
    });
    const topicForm = screen.getByRole("form", {
      name: "Example topic search",
    });
    expect(
      document.getElementById(topicLink.getAttribute("href")!.slice(1)),
    ).toBe(topicForm);
    await user.click(
      within(topicForm).getByRole("button", { name: "Submit example topic" }),
    );
    const summary = within(topicForm).getByRole("region", {
      name: "There is a problem",
    });
    expect(summary).toHaveFocus();
    const topic = within(topicForm).getByRole("textbox", {
      name: "Example topic",
    });
    await user.click(
      within(summary).getByRole("link", {
        name: /Example topic: Enter a fictional example topic/,
      }),
    );
    expect(topic).toHaveFocus();
    expect(topic).toHaveAccessibleDescription(/Use a fictional topic only/);
    await user.type(topic, "fictional community topic");
    await user.click(
      within(topicForm).getByRole("button", { name: "Submit example topic" }),
    );
    expect(
      await within(topicForm).findByText(
        "Your synthetic topic example was submitted successfully.",
      ),
    ).toBeInTheDocument();
  }, 15000);

  it("keeps topic submission progress and an owner-controlled retry after failure", async () => {
    const user = userEvent.setup();
    let resolvePending!: () => void;
    const pending = new Promise<void>((resolve) => {
      resolvePending = resolve;
    });
    const onSubmitExample = vi
      .fn<(topic: string) => Promise<void>>()
      .mockRejectedValueOnce(new Error("synthetic"))
      .mockReturnValueOnce(pending);
    render(<ResidentSupportModule onSubmitExample={onSubmitExample} />);
    const form = screen.getByRole("form", { name: "Example topic search" });
    await user.type(
      within(form).getByRole("textbox", { name: "Example topic" }),
      "fictional service",
    );
    await user.click(
      within(form).getByRole("button", { name: "Submit example topic" }),
    );
    expect(await within(form).findByRole("alert")).toHaveTextContent(
      "synthetic submission failed",
    );
    await user.click(
      within(form).getByRole("button", { name: "Retry synthetic submission" }),
    );
    await waitFor(() => expect(form).toHaveAttribute("aria-busy", "true"));
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting the synthetic example",
    );
    resolvePending();
    const result = await within(form).findByRole("region", {
      name: "Submission result",
    });
    await waitFor(() => expect(result).toHaveFocus());
    expect(onSubmitExample).toHaveBeenCalledTimes(2);
  }, 15000);

  it("keeps missed-bin error feedback current while fields are corrected", async () => {
    const user = userEvent.setup();
    render(<ResidentSupportModule />);
    const form = screen.getByRole("form", { name: "Missed-bin report" });
    const location = within(form).getByRole("textbox", {
      name: "Fictional collection location",
    });

    const date = within(form).getByRole("textbox", {
      name: "Missed collection date",
    });

    await user.type(location, "UNIT 0 / IMAGINARY BLOCK");
    expect(
      within(form).queryByRole("region", {
        name: "Check the missed-bin report",
      }),
    ).not.toBeInTheDocument();
    await user.clear(location);
    await user.click(
      within(form).getByRole("button", { name: "Submit missed-bin report" }),
    );

    const summary = within(form).getByRole("region", {
      name: "Check the missed-bin report",
    });
    expect(summary).toHaveFocus();
    expect(within(summary).getAllByRole("link")).toHaveLength(4);
    await user.click(
      within(summary).getByRole("link", {
        name: /Fictional location: Enter a fictional location/,
      }),
    );
    await user.type(location, "ABCD");
    expect(location).toHaveAttribute("aria-invalid", "true");
    expect(location).toHaveAccessibleDescription(
      /Enter a fictional location with at least 5 characters/,
    );
    expect(
      within(summary).getByRole("link", {
        name: /Fictional location: Enter a fictional location with at least 5 characters/,
      }),
    ).toBeInTheDocument();

    await user.clear(location);
    await user.type(location, "UNIT 0 / IMAGINARY BLOCK");

    expect(location).not.toHaveAttribute("aria-invalid", "true");
    expect(within(summary).getAllByRole("link")).toHaveLength(3);
    expect(
      within(summary).queryByRole("link", { name: /Fictional location:/ }),
    ).not.toBeInTheDocument();
    expect(
      within(summary).getByRole("link", {
        name: /Missed collection date: Enter a valid collection date/,
      }),
    ).toBeInTheDocument();
    expect(
      within(summary).getByRole("link", {
        name: /Synthetic report category: Choose a fictional missed-bin category/,
      }),
    ).toBeInTheDocument();
    for (const link of within(summary).getAllByRole("link")) {
      expect(link).toHaveAccessibleName(/\S/);
    }

    await user.type(date, "2026-04-15");
    expect(within(summary).getAllByRole("link")).toHaveLength(2);
    await user.click(
      within(form).getByRole("radio", {
        name: "Household collection missed on the fictional scheduled day",
      }),
    );
    expect(within(summary).getAllByRole("link")).toHaveLength(1);
    await user.click(
      within(form).getByRole("radio", {
        name: "The fictional collection day passed",
      }),
    );
    expect(
      within(form).queryByRole("region", {
        name: "Check the missed-bin report",
      }),
    ).not.toBeInTheDocument();
  });

  it("prevents repeated form activation from starting duplicate synthetic requests", async () => {
    const user = userEvent.setup();
    const pending = deferred();
    const onSubmitReport = vi
      .fn<(outcome: "success" | "failure") => Promise<void>>()
      .mockReturnValue(pending.promise);
    render(<ResidentSupportModule onSubmitReport={onSubmitReport} />);

    const form = screen.getByRole("form", { name: "Missed-bin report" });
    await user.type(
      within(form).getByRole("textbox", {
        name: "Fictional collection location",
      }),
      "UNIT 0 / IMAGINARY BLOCK",
    );
    await user.type(
      within(form).getByRole("textbox", { name: "Missed collection date" }),
      "2026-04-15",
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "Household collection missed on the fictional scheduled day",
      }),
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "The fictional collection day passed",
      }),
    );

    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(form).toHaveAttribute("aria-busy", "true");
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting synthetic report",
    );
    expect(onSubmitReport).toHaveBeenCalledOnce();
    expect(onSubmitReport).toHaveBeenCalledWith("success");

    pending.resolve();
    expect(
      await within(form).findByRole("region", {
        name: "Missed-bin report result",
      }),
    ).toHaveTextContent("submitted successfully");
  });

  it("uses the local synthetic failure outcome without showing false success", async () => {
    const user = userEvent.setup();
    render(<ResidentSupportModule />);

    const form = screen.getByRole("form", { name: "Missed-bin report" });
    await user.type(
      within(form).getByRole("textbox", {
        name: "Fictional collection location",
      }),
      "UNIT 0 / IMAGINARY BLOCK",
    );
    await user.type(
      within(form).getByRole("textbox", { name: "Missed collection date" }),
      "2026-04-15",
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "Household collection missed on the fictional scheduled day",
      }),
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "The fictional collection day passed",
      }),
    );
    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Synthetic response mode" }),
      "failure",
    );
    await user.click(
      within(form).getByRole("button", { name: "Submit missed-bin report" }),
    );

    const failure = await within(form).findByRole("region", {
      name: "Missed-bin report failure",
    });
    expect(failure).toHaveFocus();
    expect(failure).toHaveTextContent(
      "The synthetic report could not be submitted.",
    );
    expect(failure).not.toHaveTextContent(/submitted successfully/i);
    expect(
      within(form).queryByRole("region", {
        name: "Missed-bin report result",
      }),
    ).not.toBeInTheDocument();
    expect(
      within(form).getByRole("button", { name: "Retry missed-bin report" }),
    ).toBeInTheDocument();
    expect(
      within(form).getByRole("textbox", {
        name: "Fictional collection location",
      }),
    ).toHaveAttribute("readonly");
  });

  it.each([
    { moduleHeadingLevel: 2, reportHeadingLevel: 3, summaryHeadingLevel: 4 },
    { moduleHeadingLevel: 3, reportHeadingLevel: 4, summaryHeadingLevel: 5 },
  ] as const)(
    "places report errors below the report heading at level $reportHeadingLevel",
    async ({ moduleHeadingLevel, reportHeadingLevel, summaryHeadingLevel }) => {
      const user = userEvent.setup();
      render(<ResidentSupportModule headingLevel={moduleHeadingLevel} />);
      const form = screen.getByRole("form", { name: "Missed-bin report" });
      const reportHeading = within(form).getByRole("heading", {
        level: reportHeadingLevel,
        name: "Report a missed bin",
      });

      await user.click(
        within(form).getByRole("button", {
          name: "Submit missed-bin report",
        }),
      );

      const summary = within(form).getByRole("region", {
        name: "Check the missed-bin report",
      });
      expect(summary).toHaveFocus();
      const summaryHeading = within(summary).getByRole("heading", {
        level: summaryHeadingLevel,
        name: "Check the missed-bin report",
      });
      expect(reportHeading.tagName).toBe(`H${reportHeadingLevel}`);
      expect(summaryHeading.tagName).toBe(`H${summaryHeadingLevel}`);

      const location = within(form).getByRole("textbox", {
        name: "Fictional collection location",
      });
      await user.click(
        within(summary).getByRole("link", {
          name: /Fictional location: Enter a fictional location/,
        }),
      );
      expect(location).toHaveFocus();
    },
  );

  it("describes an exhausted service-unavailable retry accurately", async () => {
    const user = userEvent.setup();
    const onSubmitReport = vi
      .fn<(outcome: "success" | "failure") => Promise<void>>()
      .mockRejectedValueOnce(new Error("synthetic unavailable"))
      .mockRejectedValueOnce(new Error("synthetic unavailable"));
    render(<ResidentSupportModule onSubmitReport={onSubmitReport} />);

    const form = screen.getByRole("form", { name: "Missed-bin report" });
    await user.type(
      within(form).getByRole("textbox", {
        name: "Fictional collection location",
      }),
      "UNIT 0 / IMAGINARY BLOCK",
    );
    await user.type(
      within(form).getByRole("textbox", { name: "Missed collection date" }),
      "2026-04-15",
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "Household collection missed on the fictional scheduled day",
      }),
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "The fictional collection day passed",
      }),
    );
    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Synthetic response mode" }),
      "failure",
    );
    await user.click(
      within(form).getByRole("button", { name: "Submit missed-bin report" }),
    );
    await user.click(
      await within(form).findByRole("button", {
        name: "Retry missed-bin report",
      }),
    );

    const alert = await within(form).findByRole("alert");
    expect(alert).toHaveTextContent(
      "The service is still unavailable. Contact the service team for help.",
    );
    expect(alert).toHaveTextContent(
      "The allowed retry has been used; do not submit this example again.",
    );
    expect(alert).not.toHaveTextContent(/uncertain/i);
    expect(
      within(form).queryByRole("button", { name: "Retry missed-bin report" }),
    ).not.toBeInTheDocument();
    expect(onSubmitReport).toHaveBeenCalledTimes(2);
  });

  it("keeps the uncertain-outcome warning distinct and non-retryable", async () => {
    const user = userEvent.setup();
    const onSubmitReport = vi
      .fn<(outcome: "success" | "failure") => Promise<void>>()
      .mockResolvedValue(undefined);
    render(<ResidentSupportModule onSubmitReport={onSubmitReport} />);

    const form = screen.getByRole("form", { name: "Missed-bin report" });
    await user.type(
      within(form).getByRole("textbox", {
        name: "Fictional collection location",
      }),
      "UNIT 0 / IMAGINARY BLOCK",
    );
    await user.type(
      within(form).getByRole("textbox", { name: "Missed collection date" }),
      "2026-04-15",
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "Household collection missed on the fictional scheduled day",
      }),
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "The fictional collection day passed",
      }),
    );
    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Synthetic response mode" }),
      "uncertain",
    );
    await user.click(
      within(form).getByRole("button", { name: "Submit missed-bin report" }),
    );

    const alert = await within(form).findByRole("alert");
    expect(alert).toHaveTextContent(
      "We could not confirm whether this request completed.",
    );
    expect(alert).toHaveTextContent(
      "This is an uncertain example outcome; do not submit it again.",
    );
    expect(alert).not.toHaveTextContent("The allowed retry has been used");
    expect(
      within(form).queryByRole("button", { name: "Retry missed-bin report" }),
    ).not.toBeInTheDocument();
    expect(onSubmitReport).toHaveBeenCalledOnce();
    expect(onSubmitReport).toHaveBeenCalledWith("failure");
  });

  it("supports empty, invalid, submitting, successful, and failed missed-bin reports", async () => {
    const user = userEvent.setup();
    const pending = deferred();
    const submitExample = vi
      .fn<(outcome: "success" | "failure") => Promise<void>>()
      .mockReturnValueOnce(pending.promise)
      .mockRejectedValueOnce(new Error("synthetic"))
      .mockResolvedValueOnce(undefined);
    render(<ResidentSupportModule onSubmitReport={submitExample} />);

    const supportTopics = screen.getByRole("region", {
      name: "Support topics",
    });
    const form = screen.getByRole("form", { name: "Missed-bin report" });
    const location = within(form).getByRole("textbox", {
      name: "Fictional collection location",
    });
    const date = within(form).getByRole("textbox", {
      name: "Missed collection date",
    });
    expect(location).toHaveAccessibleDescription(/made-up street label/);

    await user.click(
      within(form).getByRole("button", { name: "Submit missed-bin report" }),
    );
    const summary = within(form).getByRole("region", {
      name: "Check the missed-bin report",
    });
    expect(summary).toHaveFocus();
    const locationError = within(summary).getByRole("link", {
      name: /Fictional location: Enter a fictional location/,
    });
    await user.click(locationError);
    expect(location).toHaveFocus();
    expect(location).toHaveAttribute("aria-invalid", "true");

    await user.type(location, "UNIT 0 / IMAGINARY BLOCK");
    await user.type(date, "not-a-date");
    await user.click(
      within(form).getByRole("button", { name: "Submit missed-bin report" }),
    );
    expect(
      within(form).getByRole("region", { name: "Check the missed-bin report" }),
    ).toHaveTextContent("Enter a valid collection date as YYYY-MM-DD.");
    await user.clear(date);
    await user.type(date, "2026-04-15");
    await user.click(
      within(form).getByRole("radio", {
        name: "Household collection missed on the fictional scheduled day",
      }),
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "The fictional collection day passed",
      }),
    );
    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Synthetic response mode" }),
      "success",
    );
    await user.click(
      within(form).getByRole("button", { name: "Submit missed-bin report" }),
    );

    expect(form).toHaveAttribute("aria-busy", "true");
    expect(location).toHaveAttribute("readonly");
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting synthetic report",
    );
    pending.resolve();
    const reportResult = await within(form).findByRole("region", {
      name: "Missed-bin report result",
    });
    await waitFor(() => expect(reportResult).toHaveFocus());
    expect(reportResult).toHaveClass("missed-bin-report__focus-target");
    expect(within(reportResult).getByRole("status")).toHaveTextContent(
      "Synthetic missed-bin report submitted successfully.",
    );
    expect(within(reportResult).getByRole("status")).toHaveTextContent(
      "Recovery method: correction.",
    );

    await user.click(
      within(reportResult).getByRole("button", {
        name: "Start another example report",
      }),
    );
    const reportHeading = within(form).getByRole("heading", {
      name: "Report a missed bin",
    });
    await waitFor(() => expect(reportHeading.parentElement).toHaveFocus());
    expect(reportHeading.parentElement).toHaveClass(
      "missed-bin-report__focus-target",
    );
    await user.type(location, "UNIT 0 / IMAGINARY BLOCK");
    await user.type(date, "2026-04-15");
    await user.click(
      within(form).getByRole("radio", {
        name: "Household collection missed on the fictional scheduled day",
      }),
    );
    await user.click(
      within(form).getByRole("radio", {
        name: "The fictional collection day passed",
      }),
    );
    await user.selectOptions(
      within(form).getByRole("combobox", { name: "Synthetic response mode" }),
      "failure",
    );
    const submitButton = within(form).getByRole("button", {
      name: "Submit missed-bin report",
    });
    submitButton.focus();
    await user.keyboard("{Enter}");
    expect(await within(form).findByRole("alert")).toHaveTextContent(
      "synthetic report could not be submitted",
    );
    const failureRegion = within(form).getByRole("region", {
      name: "Missed-bin report failure",
    });
    await waitFor(() => expect(failureRegion).toHaveFocus());
    expect(failureRegion).toHaveClass("missed-bin-report__focus-target");
    await user.tab();
    const retryButton = within(form).getByRole("button", {
      name: "Retry missed-bin report",
    });
    expect(retryButton).toHaveFocus();
    await user.keyboard("{Enter}");
    const recoveredResult = await within(form).findByRole("region", {
      name: "Missed-bin report result",
    });
    await waitFor(() => expect(recoveredResult).toHaveFocus());
    expect(recoveredResult).toHaveClass("missed-bin-report__focus-target");
    expect(within(recoveredResult).getByRole("status")).toHaveTextContent(
      "Synthetic missed-bin report submitted successfully.",
    );
    expect(within(recoveredResult).getByRole("status")).toHaveTextContent(
      "Fictional reference: DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001",
    );
    expect(within(recoveredResult).getByRole("status")).toHaveTextContent(
      "recovered after one retry",
    );
    expect(within(recoveredResult).getByRole("status")).toHaveTextContent(
      "Recovery method: retry.",
    );
    expect(supportTopics).toBe(
      screen.getByRole("region", { name: "Support topics" }),
    );
    expect(submitExample).toHaveBeenCalledTimes(3);
  }, 15000);
});
