import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ServiceModuleBoundary } from "./ServiceModuleBoundary";

function BrokenService(): never {
  throw new Error("internal stack and report payload");
}

describe("ServiceModuleBoundary", () => {
  it("contains render failures with safe recovery guidance and preserves siblings", () => {
    render(
      <>
        <ServiceModuleBoundary>
          <BrokenService />
        </ServiceModuleBoundary>
        <section aria-label="Other available service">
          Other service remains available
        </section>
      </>,
    );

    const fallback = screen.getByRole("alert");
    expect(fallback).toHaveTextContent(
      "The missed-bin demonstration cannot be displayed.",
    );
    expect(fallback).not.toHaveTextContent(/internal stack|report payload/i);
    expect(
      screen.getByRole("link", { name: "Return to available services" }),
    ).toHaveAttribute("href", "#available-services");
    expect(
      screen.getByRole("region", { name: "Other available service" }),
    ).toHaveTextContent("Other service remains available");
  });

  it("contains a Permits render failure with a safe next step", () => {
    const rawError = /internal stack|report payload/i;
    render(
      <>
        <ServiceModuleBoundary
          unavailableTitle="Permits are temporarily unavailable"
          unavailableMessage="The permits appointment demonstration cannot be displayed. No appointment details are available here. You can continue to other available services."
        >
          <BrokenService />
        </ServiceModuleBoundary>
        <section aria-label="Other service example">
          Other service remains available
        </section>
      </>,
    );

    expect(
      screen.getByRole("heading", {
        name: "Permits are temporarily unavailable",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The permits appointment demonstration cannot be displayed. No appointment details are available here.",
    );
    expect(screen.getByRole("alert")).not.toHaveTextContent(rawError);
    expect(
      screen.getByRole("link", { name: "Return to available services" }),
    ).toHaveAttribute("href", "#available-services");
    expect(
      screen.getByRole("region", { name: "Other service example" }),
    ).toHaveTextContent("Other service remains available");
    expect(screen.getByRole("alert")).not.toHaveTextContent(
      "Error: internal stack and report payload",
    );
  });
});
