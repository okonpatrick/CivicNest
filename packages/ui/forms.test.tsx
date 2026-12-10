import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Checkbox,
  CheckboxGroup,
  FormErrorSummary,
  FormField,
  RadioGroup,
  Select,
  ServiceCard,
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
  it("renders a named error summary and focuses the first enabled control in a group", async () => {
    const user = userEvent.setup();
    render(
      <>
        <FormErrorSummary
          errors={[
            {
              fieldId: "example-options",
              label: "Example options",
              message: "Choose an available option.",
            },
          ]}
          heading="There is a problem"
        />
        <fieldset id="example-options">
          <legend>Example options</legend>
          <input disabled name="example" type="radio" />
          <input name="example" type="radio" />
        </fieldset>
      </>,
    );

    const summary = screen.getByRole("region", {
      name: "There is a problem",
    });
    expect(summary).toHaveAttribute("tabindex", "-1");
    expect(
      within(summary).getByRole("heading", {
        level: 2,
        name: "There is a problem",
      }),
    ).toBeInTheDocument();
    const errorLink = within(summary).getByRole("link", {
      name: "Example options: Choose an available option.",
    });
    expect(errorLink).toHaveAttribute("href", "#example-options");

    await user.click(errorLink);
    expect(
      document.querySelectorAll<HTMLInputElement>(
        '#example-options input[type="radio"]',
      )[1],
    ).toHaveFocus();
  });

  it("does not render a summary when there are no errors", () => {
    const { container } = render(
      <FormErrorSummary errors={[]} heading="There is a problem" />,
    );

    expect(container).toBeEmptyDOMElement();
  });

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
    expect(
      screen.getAllByText("(Required)", {
        selector: ".cn-form-field__required",
      }),
    ).toHaveLength(3);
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
          minimumSelectionText="Required selection: choose at least one option."
          name="access-options"
          onChange={onCategoryChange}
          options={[
            { value: "option-a", label: "Option A" },
            { value: "option-b", label: "Option B" },
          ]}
          required
          requiredText="Mandatory"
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
    expect(accessGroup).not.toHaveAttribute("aria-required");
    expect(accessGroup).toHaveAccessibleDescription(
      "Select any choices that apply. Required selection: choose at least one option. Choose at least one option.",
    );
    expect(
      within(accessGroup).getByText("(Mandatory)", {
        selector: ".cn-form-field__required",
      }),
    ).toBeInTheDocument();
    expect(
      within(accessGroup).getByText(
        /Required selection: choose at least one option/,
      ),
    ).toBeInTheDocument();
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

  describe("ServiceCard", () => {
    it("supports spanning the host grid without changing its accessible name", () => {
      render(
        <ServiceCard
          title="Example service"
          description="A fictional example."
          spanFullWidth
        />,
      );

      const card = screen.getByRole("article", { name: "Example service" });
      expect(card).toHaveClass("service-card--full-width");
      expect(card).toHaveAccessibleDescription("A fictional example.");
      expect(getStylesheetRule(".service-card--full-width")).toContain(
        "grid-column: 1 / -1",
      );
    });
  });

  it.each([320, 1280])(
    "keeps choice controls compact inside service cards at %ipx",
    async (viewportWidth) => {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: viewportWidth,
      });

      render(
        <ServiceCard title="Example service" description="Synthetic example.">
          <CheckboxGroup
            label="Example choices"
            name="example-checkboxes"
            options={[
              { value: "one", label: "A long but readable checkbox label" },
            ]}
          />
          <RadioGroup
            label="Example options"
            name="example-radios"
            options={[
              { value: "one", label: "A long but readable radio label" },
            ]}
          />
        </ServiceCard>,
      );

      const checkbox = screen.getByRole("checkbox", {
        name: "A long but readable checkbox label",
      });
      const radio = screen.getByRole("radio", {
        name: "A long but readable radio label",
      });
      expect(getComputedStyle(checkbox).width).toBe("1.25rem");
      expect(getComputedStyle(radio).width).toBe("1.25rem");
      expect(
        getStylesheetRule(".service-card input:not(.cn-form-choice__input)"),
      ).toContain("width: 100%");
      expect(getStylesheetRule(".cn-form-choice__label")).toContain(
        "overflow-wrap: anywhere",
      );

      const user = userEvent.setup();
      await user.tab();
      expect(checkbox).toHaveFocus();
      expect(getStylesheetRule(".cn-form-group :focus-visible")).toContain(
        "outline: var(--cn-focus-ring-width) solid var(--cn-focus-ring-color)",
      );
      await user.tab();
      expect(radio).toHaveFocus();
    },
  );
});
