import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("introduces the CivicNest community platform", () => {
    render(<App appName="CivicNest Test Demo" />);

    expect(
      screen
        .getAllByRole("heading")
        .map((heading) => [heading.tagName, heading.textContent]),
    ).toEqual([
      ["H1", "Welcome to CivicNest Test Demo"],
      ["H2", "Shared token and release reference"],
      ["H2", "Available services"],
      ["H3", "Resident support"],
      ["H4", "Support topics"],
      ["H4", "Report a missed bin"],
      ["H3", "Permits"],
      ["H4", "Appointment options"],
      ["H4", "Request a permit appointment"],
      ["H3", "Community services"],
      ["H4", "Community resources"],
      ["H4", "Request facility access"],
      ["H5", "No sample availability checked"],
    ]);

    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getAllByRole("navigation")).toHaveLength(4);
    for (const navigationName of [
      "Page sections",
      "Resident support sections",
      "Permits sections",
      "Community services sections",
    ]) {
      expect(
        screen.getByRole("navigation", { name: navigationName }),
      ).toBeInTheDocument();
    }
    expect(
      screen.getByText("A stronger community starts here"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Welcome to CivicNest Test Demo" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse available services" }),
    ).toHaveAttribute("href", "#available-services");
    expect(
      screen.getByText(/discovering and connecting with local services/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Resident support" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Permits" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Community services" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Shared token and release reference",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "@civicnest/design-tokens: Unversioned workspace source",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("@civicnest/ui: Unversioned workspace source"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("@civicnest/utils: Unversioned workspace source"),
    ).toBeInTheDocument();
    for (const moduleName of [
      "Missed-bin report (Resident Support)",
      "Resident Support",
      "Permits",
      "Community Services",
    ]) {
      expect(
        screen.getByText(`${moduleName} module`).parentElement,
      ).toHaveTextContent("Unversioned workspace source");
    }
    expect(
      screen.getByText(/not independently published or deployed/i),
    ).toBeInTheDocument();
    expect(screen.getByText("#005fcc")).toBeInTheDocument();
    expect(
      screen.getByText("Dark-surface focus").parentElement,
    ).toHaveTextContent("#ffffff");
  });

  it("renders only safe version metadata and excludes environment or provider details", () => {
    render(<App appName="CivicNest Test Demo" />);

    const releaseRegion = screen.getByRole("region", {
      name: "Shared token and release reference",
    });
    const terms = Array.from(releaseRegion.querySelectorAll("dt")).map((dt) => [
      dt.textContent,
      dt.nextElementSibling?.textContent,
    ]);

    expect(terms).toEqual([
      ["Shared UI package", "@civicnest/ui: Unversioned workspace source"],
      [
        "Shared token package",
        "@civicnest/design-tokens: Unversioned workspace source",
      ],
      [
        "Shared request-state package",
        "@civicnest/utils: Unversioned workspace source",
      ],
      [
        "Missed-bin report (Resident Support) module",
        "Unversioned workspace source",
      ],
      ["Resident Support module", "Unversioned workspace source"],
      ["Permits module", "Unversioned workspace source"],
      ["Community Services module", "Unversioned workspace source"],
    ]);

    expect(
      within(releaseRegion).getByText(/synthetic examples only/i),
    ).toBeInTheDocument();
    expect(releaseRegion.textContent).not.toMatch(
      /https?:\/\/|\/api\/|VITE_|SECRET|API_KEY|PASSWORD|endpoint|provider/i,
    );
  });
});
