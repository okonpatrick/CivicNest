import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ResidentSupportModule } from "./index";

function deferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, reject, resolve };
}

describe("ResidentSupportModule", () => {
  it("focuses the validation summary then its field link, without focus jumps while typing", async () => {
    const user = userEvent.setup();
    render(<ResidentSupportModule />);

    const navigation = screen.getByRole("navigation", {
      name: "Resident support sections",
    });
    const navigationLinks = within(navigation).getAllByRole("link");
    expect(navigationLinks).toHaveLength(2);
    for (const link of navigationLinks) {
      expect(document.getElementById(link.getAttribute("href")!.slice(1))).toBe(
        link.textContent === "Support topics"
          ? screen.getByRole("region", { name: "Support topics" })
          : screen.getByRole("form", { name: "Example topic search" }),
      );
    }

    expect(
      screen.getByRole("heading", { name: "Resident support" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Support topics" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Example guidance is ready/)).toBeInTheDocument();

    const form = screen.getByRole("form", { name: "Example topic search" });
    const topic = within(form).getByRole("textbox", { name: "Example topic" });
    const submit = within(form).getByRole("button", {
      name: "Submit example topic",
    });

    await user.tab();
    expect(navigationLinks[0]).toHaveFocus();
    await user.tab();
    expect(navigationLinks[1]).toHaveFocus();
    await user.tab();
    expect(topic).toHaveFocus();
    await user.tab();
    expect(submit).toHaveFocus();
    await user.keyboard("{Enter}");
    const summary = within(form).getByRole("region", {
      name: "There is a problem",
    });
    expect(summary).toHaveFocus();
    expect(summary).toHaveTextContent("Example topic");
    const errorLink = within(summary).getByRole("link", {
      name: "Example topic: Enter a fictional example topic.",
    });
    await user.click(errorLink);
    expect(topic).toHaveFocus();
    expect(topic).toHaveAttribute("aria-invalid", "true");
    expect(topic).toHaveAccessibleDescription(
      "Use a fictional topic only; this demonstration does not send requests. Enter a fictional example topic.",
    );

    await user.type(topic, "fictional community topic");
    expect(topic).toHaveFocus();
    expect(
      within(form).queryByRole("region", { name: "There is a problem" }),
    ).not.toBeInTheDocument();
    await user.click(submit);
    expect(
      await within(form).findByText(
        "Your synthetic topic example was submitted successfully.",
      ),
    ).toBeInTheDocument();
  });

  it("exposes pending state, blocks duplicate submission, then announces success", async () => {
    const user = userEvent.setup();
    const submission = deferred<void>();
    const onSubmitExample = vi.fn<(topic: string) => Promise<void>>(
      () => submission.promise,
    );
    render(<ResidentSupportModule onSubmitExample={onSubmitExample} />);

    const form = screen.getByRole("form", { name: "Example topic search" });
    const topic = within(form).getByRole("textbox", { name: "Example topic" });
    await user.type(topic, "fictional service");
    await user.click(
      within(form).getByRole("button", { name: "Submit example topic" }),
    );

    expect(onSubmitExample).toHaveBeenCalledOnce();
    expect(onSubmitExample).toHaveBeenCalledWith("fictional service");
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(topic).toHaveAttribute("readonly");
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting the synthetic example...",
    );
    const submit = within(form).getByRole("button", {
      name: "Submit example topic",
    });
    expect(submit).toBeDisabled();
    expect(submit).toHaveAttribute("aria-busy", "true");

    await user.click(submit);
    expect(onSubmitExample).toHaveBeenCalledOnce();
    submission.resolve();

    expect(
      await within(form).findByText(
        "Your synthetic topic example was submitted successfully.",
      ),
    ).toBeInTheDocument();
    expect(form).toHaveAttribute("aria-busy", "false");
  });

  it("clears stale failure feedback when corrected and keeps focus stable", async () => {
    const user = userEvent.setup();
    const onSubmitExample = vi
      .fn<(topic: string) => Promise<void>>()
      .mockRejectedValueOnce(new Error("Synthetic failure"))
      .mockResolvedValueOnce();
    render(<ResidentSupportModule onSubmitExample={onSubmitExample} />);

    const form = screen.getByRole("form", { name: "Example topic search" });
    const topic = within(form).getByRole("textbox", { name: "Example topic" });
    const submit = within(form).getByRole("button", {
      name: "Submit example topic",
    });

    await user.type(topic, "fictional service");
    await user.click(submit);
    expect(await within(form).findByRole("alert")).toBeInTheDocument();
    expect(submit).toHaveFocus();

    await user.clear(topic);
    expect(topic).toHaveFocus();
    await user.type(topic, "corrected fictional service");
    expect(topic).toHaveFocus();
    expect(within(form).queryByRole("alert")).not.toBeInTheDocument();

    await user.click(submit);
    expect(onSubmitExample).toHaveBeenNthCalledWith(
      2,
      "corrected fictional service",
    );
    expect(submit).toHaveFocus();
    expect(
      await within(form).findByText(
        "Your synthetic topic example was submitted successfully.",
      ),
    ).toBeInTheDocument();
  });

  it("keeps a consumer-owned retry available after failure and restores focus on retry success", async () => {
    const user = userEvent.setup();
    const retrySubmission = deferred<void>();
    const onSubmitExample = vi
      .fn<(topic: string) => Promise<void>>()
      .mockRejectedValueOnce(new Error("Synthetic failure"))
      .mockReturnValueOnce(retrySubmission.promise);
    render(<ResidentSupportModule onSubmitExample={onSubmitExample} />);

    const form = screen.getByRole("form", { name: "Example topic search" });
    const topic = within(form).getByRole("textbox", { name: "Example topic" });
    await user.type(topic, "fictional service");
    await user.click(
      within(form).getByRole("button", { name: "Submit example topic" }),
    );

    expect(await within(form).findByRole("alert")).toHaveTextContent(
      "The synthetic submission failed. You can edit the topic or retry.",
    );
    const retry = within(form).getByRole("button", {
      name: "Retry synthetic submission",
    });
    await user.click(retry);

    expect(onSubmitExample).toHaveBeenCalledTimes(2);
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(retry).toBeDisabled();
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Submitting the synthetic example...",
    );
    await user.click(retry);
    expect(onSubmitExample).toHaveBeenCalledTimes(2);

    retrySubmission.resolve();
    expect(
      await within(form).findByRole("region", {
        name: "Submission result",
      }),
    ).toHaveFocus();
    expect(within(form).getByRole("status")).toHaveTextContent(
      "Your synthetic topic example was submitted successfully.",
    );
  });
});
