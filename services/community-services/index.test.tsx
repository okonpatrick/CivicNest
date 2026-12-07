import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CommunityServicesModule } from "./index";

describe("CommunityServicesModule", () => {
  it("announces failure, recovery, and empty example results", async () => {
    const user = userEvent.setup();
    render(<CommunityServicesModule />);

    const card = screen.getByRole("article", { name: "Community services" });
    const navigation = within(card).getByRole("navigation", {
      name: "Community services sections",
    });
    const resourcesLink = within(navigation).getByRole("link", {
      name: "Community resources",
    });
    const facilityAccessLink = within(navigation).getByRole("link", {
      name: "Facility access request",
    });
    expect(
      document.getElementById(resourcesLink.getAttribute("href")!.slice(1)),
    ).toBe(within(card).getByRole("region", { name: "Community resources" }));
    expect(facilityAccessLink).toHaveAttribute(
      "href",
      "#community-facility-access",
    );
    expect(document.getElementById("community-facility-access")).toBeTruthy();
    expect(
      within(card).getByRole("heading", { name: "Community resources" }),
    ).toBeInTheDocument();
    expect(within(card).getByRole("alert")).toHaveTextContent(
      "The synthetic sample request failed. Example services could not be loaded.",
    );

    const retry = within(card).getByRole("button", {
      name: "Retry sample request",
    });
    await user.tab();
    expect(resourcesLink).toHaveFocus();
    await user.tab();
    expect(facilityAccessLink).toHaveFocus();
    await user.tab();
    expect(retry).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(
      within(card).getByRole("region", { name: "Community resources" }),
    ).toHaveFocus();
    const success = within(
      within(card).getByRole("region", { name: "Community resources" }),
    ).getByRole("status");
    expect(success).toHaveTextContent("Community learning and shared skills");
    expect(success).toHaveTextContent("no real service listing");
    expect(
      within(card).getByRole("button", {
        name: "Show no sample results",
      }),
    ).toBeEnabled();

    await user.click(
      within(card).getByRole("button", { name: "Show no sample results" }),
    );
    expect(
      within(card).getByRole("region", { name: "Community resources" }),
    ).toHaveFocus();
    expect(
      within(card).getByRole("heading", { name: "No example services found" }),
    ).toBeInTheDocument();
    expect(
      within(card).getByText(
        "No sample services match this fictional example.",
      ),
    ).toBeInTheDocument();
    await user.click(
      within(card).getByRole("button", { name: "Show sample services" }),
    );
    expect(
      within(card).getByRole("region", { name: "Community resources" }),
    ).toHaveFocus();
    expect(
      within(
        within(card).getByRole("region", { name: "Community resources" }),
      ).getByRole("status"),
    ).toHaveTextContent("Community learning and shared skills");
  }, 10000);
});
