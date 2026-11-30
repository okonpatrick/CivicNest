import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Checkbox,
  CheckboxGroup,
  FormField,
  RadioGroup,
  Select,
  TextArea,
  TextInput,
} from "./index";

function getStylesheetRule(selector: string): string | undefined {
  return Array.from(document.styleSheets)
    .flatMap((styleSheet) => Array.from(styleSheet.cssRules))
    .map((rule) => rule.cssText)
    .find((rule) => rule.includes(selector));
}

describe("shared form field components", () => {
  it("associates labels, caller descriptions, errors, and native required state", () => {
    render(
      <FormField>
        <TextInput
          aria-describedby="external-help"
          description="Use a public location in this example."
          error="Enter a location."
          label="Service location"
          required
        />
        <span id="external-help">Additional location guidance.</span>
        <TextArea
          description="Keep the example brief."
          label="Request details"
          required
        />
        <Select
          description="Choose one example category."
          label="Request category"
          required
        >
          <option value="">Choose a category</option>
          <option value="category-one">Category one</option>
        </Select>
      </FormField>,
    );

    const location = screen.getByRole("textbox", {
      name: "Service location",
    });
    expect(location).toBeRequired();
    expect(location).toHaveAttribute("aria-invalid", "true");
    expect(location).toHaveAccessibleDescription(
      "Additional location guidance. Use a public location in this example. Enter a location.",
    );
    expect(
      screen.getByText("Enter a location.", {
        selector: ".cn-form-field__error",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("textbox", { name: "Request details" }),
    ).toBeRequired();
    expect(
      screen.getByRole("combobox", { name: "Request category" }),
    ).toBeRequired();
  });

  it("renders native checkbox and radio groups with an accessible legend", async () => {
    const user = userEvent.setup();
    const onCategoryChange = vi.fn();
    const onPreferenceChange = vi.fn();

    render(
      <>
        <Checkbox
          label="Include this synthetic example"
          name="include-example"
          required
        />
        <CheckboxGroup
          defaultValue={["option-a"]}
          description="Select any choices that apply."
          error="Choose at least one option."
          label="Example checkbox choices"
          name="access-options"
          onChange={onCategoryChange}
          options={[
            { value: "option-a", label: "Option A" },
            { value: "option-b", label: "Option B" },
          ]}
          required
        />
        <RadioGroup
          defaultValue="choice-a"
          description="Choose one option."
          label="Example radio choices"
          name="choice-group"
          onChange={onPreferenceChange}
          options={[
            { value: "choice-a", label: "Choice A" },
            { value: "choice-b", label: "Choice B" },
          ]}
          required
        />
      </>,
    );

    expect(
      screen.getByRole("checkbox", {
        name: "Include this synthetic example",
      }),
    ).toBeRequired();

    const accessGroup = screen.getByRole("group", {
      name: "Example checkbox choices",
    });
    expect(accessGroup).toHaveAttribute("aria-required", "true");
    expect(accessGroup).toHaveAccessibleDescription(
      "Select any choices that apply. Choose at least one option.",
    );
    const optionA = within(accessGroup).getByRole("checkbox", {
      name: "Option A",
    });
    expect(optionA).toBeChecked();
    expect(optionA).toHaveAttribute("aria-invalid", "true");
    await user.click(
      within(accessGroup).getByRole("checkbox", { name: "Option B" }),
    );
    expect(onCategoryChange).toHaveBeenLastCalledWith(["option-a", "option-b"]);

    const preferenceGroup = screen.getByRole("group", {
      name: "Example radio choices",
    });
    expect(
      within(preferenceGroup).getByRole("radio", { name: "Choice A" }),
    ).toBeRequired();
    const choiceB = within(preferenceGroup).getByRole("radio", {
      name: "Choice B",
    });
    await user.click(choiceB);
    expect(choiceB).toBeChecked();
    expect(onPreferenceChange).toHaveBeenCalledWith("choice-b");
  });

  it("keeps the form controls keyboard focusable with a visible focus treatment", async () => {
    const user = userEvent.setup();
    render(
      <>
        <TextInput label="Search public services" />
        <Checkbox label="Show synthetic results" />
      </>,
    );

    await user.tab();
    expect(
      screen.getByRole("textbox", { name: "Search public services" }),
    ).toHaveFocus();
    await user.tab();
    expect(
      screen.getByRole("checkbox", { name: "Show synthetic results" }),
    ).toHaveFocus();
    expect(getStylesheetRule(".cn-form-field :focus-visible")).toContain(
      "outline: var(--cn-focus-ring-width) solid var(--cn-focus-ring-color)",
    );
    expect(getStylesheetRule(".cn-form-field__input")).toContain(
      "max-width: 100%",
    );
  });
});
