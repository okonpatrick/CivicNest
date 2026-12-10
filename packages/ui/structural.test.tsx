import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  ContentRegion,
  Heading,
  MainContent,
  PageLayout,
  ResponsiveFormGrid,
  SiteNavigation,
  SkipNavigation,
} from "./index";

describe("structural and navigation components", () => {
  it("provides a skip link, focusable main landmark, and native heading structure", async () => {
    const user = userEvent.setup();

    render(
      <PageLayout>
        <SkipNavigation targetId="main-content">
          Skip to main content
        </SkipNavigation>
        <SiteNavigation
          label="Service navigation"
          items={[
            {
              href: "/services/resident-support",
              label: "Resident support",
            },
            { href: "/services/permits", label: "Permits", current: true },
            {
              href: "/services/community-services",
              label:
                "Community services with a deliberately long example navigation label",
            },
          ]}
        />
        <MainContent id="main-content">
          <Heading id="page-title" level={1}>
            Example services
          </Heading>
          <ContentRegion labelledBy="section-title">
            <Heading id="section-title" level={2}>
              Current services
            </Heading>
            <p>Example content.</p>
          </ContentRegion>
        </MainContent>
      </PageLayout>,
    );

    const skipLink = screen.getByRole("link", {
      name: "Skip to main content",
    });
    const main = screen.getByRole("main");
    const navigation = screen.getByRole("navigation", {
      name: "Service navigation",
    });
    const currentLink = within(navigation).getByRole("link", {
      name: "Permits",
    });

    expect(skipLink).toHaveAttribute("href", "#main-content");
    expect(main).toHaveAttribute("tabindex", "-1");
    expect(
      screen.getByRole("heading", { name: "Example services", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Current services" }),
    ).toBeInTheDocument();
    expect(currentLink).toHaveAttribute("aria-current", "page");
    expect(
      within(navigation).getByRole("link", {
        name: "Community services with a deliberately long example navigation label",
      }),
    ).toHaveStyle({ overflowWrap: "anywhere" });
    expect(
      getComputedStyle(within(navigation).getByRole("list")).flexWrap,
    ).toBe("wrap");

    await user.tab();
    expect(skipLink).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(main).toHaveFocus();
    expect(window.location.hash).toBe("#main-content");
  });

  it("provides the shared responsive form grid wrapper", () => {
    render(
      <ResponsiveFormGrid>
        <div>
          <label htmlFor="first-example">First example</label>
          <input id="first-example" />
        </div>
        <div>
          <label htmlFor="second-example">Second example</label>
          <input id="second-example" />
        </div>
      </ResponsiveFormGrid>,
    );

    const firstInput = screen.getByLabelText("First example");
    const grid = firstInput.parentElement?.parentElement;
    expect(grid).toHaveClass("cn-responsive-form-grid");
    if (!grid) throw new Error("ResponsiveFormGrid wrapper is missing.");
    expect(within(grid).getByLabelText("Second example")).toBeInTheDocument();
  });
});
