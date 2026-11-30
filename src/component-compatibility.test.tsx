import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ComponentPackageCompatibilityConsumer } from "../consumer-fixtures/component-compatibility";

describe("shared component package compatibility", () => {
  it("renders and operates a consumer using supported package-root exports", async () => {
    const user = userEvent.setup();
    render(<ComponentPackageCompatibilityConsumer />);

    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(
      screen.getByRole("navigation", {
        name: "Compatibility example sections",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Supported public exports" }),
    ).toBeInTheDocument();

    const action = screen.getByRole("button", {
      name: "Confirm synthetic state",
    });
    await user.tab();
    expect(
      screen.getByRole("link", { name: "Skip to compatibility example" }),
    ).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Example section" })).toHaveFocus();
    await user.tab();
    expect(action).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(screen.getByRole("status")).toHaveTextContent(
      "The public component contract is available.",
    );
  });
});
