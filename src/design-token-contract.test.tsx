import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy as tokens,
} from "@civicnest/design-tokens";
import { CommunityServicesModule } from "@civicnest/community-services";
import { PermitsModule } from "@civicnest/permits";
import { ResidentSupportModule } from "@civicnest/resident-support";
import { publicTokenValues } from "../consumer-fixtures/design-tokens";

function getStylesheetRule(selector: string): string | undefined {
  return Array.from(document.styleSheets)
    .flatMap((styleSheet) => Array.from(styleSheet.cssRules))
    .map((rule) => rule.cssText)
    .find((rule) => rule.includes(selector));
}

function resolveToken(path: string): string {
  const value = path
    .split(".")
    .reduce<unknown>(
      (current, segment) =>
        current && typeof current === "object"
          ? (current as Record<string, unknown>)[segment]
          : undefined,
      tokens,
    );

  if (typeof value !== "string") {
    throw new Error(`Expected public token "${path}" to be a string.`);
  }
  return value;
}

describe("public design-token contracts", () => {
  it("uses structurally valid values for every categorized semantic token", () => {
    const colorPattern = /^#[\da-f]{6}$/i;
    const dimensionPattern = /^(?:\d+(?:\.\d+)?)(?:px|rem|em)$/;
    const numericPattern = /^\d+(?:\.\d+)?$/;

    for (const [path, value] of Object.entries(publicTokenValues)) {
      expect(value, path).toEqual(resolveToken(path));

      if (
        path.startsWith("color.") ||
        path === "focus.ring.color" ||
        /^interaction\.(?:hover|active|disabled)\.(?:text|surface)$/.test(path)
      ) {
        expect(value, path).toMatch(colorPattern);
      } else if (path === "typography.family.body") {
        expect(value.trim(), path).not.toBe("");
        expect(value, path).toMatch(/(?:system-ui|sans-serif)/);
      } else if (path.startsWith("typography.weight.")) {
        expect(value, path).toMatch(numericPattern);
        expect(Number(value), path).toBeGreaterThanOrEqual(100);
        expect(Number(value), path).toBeLessThanOrEqual(900);
      } else if (
        path.startsWith("typography.lineHeight.") ||
        path.endsWith(".opacity")
      ) {
        expect(value, path).toMatch(numericPattern);
        expect(Number(value), path).toBeGreaterThan(0);
        if (path.endsWith(".opacity")) {
          expect(Number(value), path).toBeLessThanOrEqual(1);
        }
      } else {
        expect(value, path).toMatch(dimensionPattern);
        expect(Number.parseFloat(value), path).toBeGreaterThan(0);
      }
    }

    expect(
      Number.parseFloat(tokens.responsive.breakpoint.compact),
    ).toBeLessThan(Number.parseFloat(tokens.responsive.breakpoint.wide));
    expect(civicNestFocusRingTokens).toEqual({
      colorOnLightSurface: "#005fcc",
      colorOnDarkSurface: "#ffffff",
    });
  });

  it("applies the public focus token to a keyboard-focused service action", async () => {
    const user = userEvent.setup();
    render(<PermitsModule />);

    await user.tab();
    await user.tab();
    await user.tab();
    const action = screen.getByRole("button", {
      name: "Search sample availability",
    });

    expect(action).toHaveFocus();

    const permits = screen.getByRole("article", { name: "Permits" });
    expect(permits).toHaveStyle({
      "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
      "--cn-focus-ring-width": tokens.focus.ring.width,
      "--cn-focus-ring-offset": tokens.focus.ring.offset,
    });
    expect(
      within(permits).getByRole("region", {
        name: "Sample appointment availability",
      }),
    ).not.toHaveAttribute("style");
    expect(getStylesheetRule(".service-card :focus-visible")).toContain(
      "outline: var(--cn-focus-ring-width) solid var(--cn-focus-ring-color)",
    );
  });

  it("keeps migrated focus visible and status/error communication keyboard-operable", async () => {
    const user = userEvent.setup();
    render(
      <>
        <PermitsModule />
        <CommunityServicesModule />
      </>,
    );

    await user.tab();
    await user.tab();
    await user.tab();
    const permits = screen.getByRole("article", { name: "Permits" });
    const permitsAction = within(permits).getByRole("button", {
      name: "Search sample availability",
    });
    expect(permitsAction).toHaveFocus();
    expect(
      within(permits).getByRole("region", {
        name: "Sample appointment availability",
      }),
    ).not.toHaveAttribute("style");
    expect(
      within(permits).getByRole("region", {
        name: "Sample appointment availability",
      }),
    ).toHaveTextContent(
      "Search for sample appointment windows to see fictional availability.",
    );

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    const community = screen.getByRole("article", {
      name: "Community services",
    });
    expect(community).toHaveClass("service-card--full-width");
    const retryAction = within(community).getByRole("button", {
      name: "Retry sample request",
    });
    expect(retryAction).toHaveFocus();
    expect(community).toHaveAccessibleName("Community services");
    expect(
      within(community).getByRole("region", { name: "Community resources" }),
    ).not.toHaveAttribute("style");
    expect(within(community).getByRole("alert")).toHaveTextContent(
      "The synthetic sample request failed.",
    );

    await user.keyboard("{Enter}");
    expect(
      within(
        within(community).getByRole("region", { name: "Community resources" }),
      ).getByRole("status"),
    ).toHaveTextContent("Community learning and shared skills");
  });

  it("inherits the shared focus token and exposes a keyboard error path", async () => {
    const user = userEvent.setup();
    render(<ResidentSupportModule />);

    const card = screen.getByRole("article", { name: "Resident support" });
    const input = within(card).getByRole("textbox", { name: "Example topic" });
    expect(card).toHaveStyle({
      "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
    });

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(input).toHaveFocus();
    await user.tab();
    await user.keyboard("{Enter}");

    const summary = within(card).getByRole("region", {
      name: "There is a problem",
    });
    expect(summary).toHaveFocus();
    expect(summary).toHaveTextContent("Enter a fictional example topic.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Use a fictional topic only; this demonstration does not send requests. Enter a fictional example topic.",
    );
  });

  it("provides shared focus for programmatically focused service content", () => {
    const focusRule = getStylesheetRule('.service-card [tabindex="-1"]:focus');
    expect(focusRule).toContain("outline: var(--cn-focus-ring-width)");
    expect(
      Array.from(document.styleSheets)
        .flatMap((styleSheet) => Array.from(styleSheet.cssRules))
        .map((rule) => rule.cssText)
        .some(
          (rule) =>
            rule.includes("@media (forced-colors: active)") &&
            rule.includes('.service-card [tabindex="-1"]:focus') &&
            rule.includes("CanvasText"),
        ),
    ).toBe(true);
  });

  it("communicates token-backed request errors through an accessible alert", () => {
    render(<CommunityServicesModule />);

    const card = screen.getByRole("article", { name: "Community services" });
    const alert = within(card).getByRole("alert");
    expect(alert).toHaveTextContent("The synthetic sample request failed.");
    expect(alert).toHaveStyle({
      "--cn-feedback-error-text": tokens.color.state.error,
      "--cn-feedback-error-surface": tokens.color.state.errorSurface,
      "--cn-feedback-error-border": tokens.color.state.errorBorder,
    });
    expect(getStylesheetRule(".cn-alert-message {")).toContain(
      "var(--cn-feedback-error-text)",
    );
  });
});
