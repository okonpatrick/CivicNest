# Shared form and validation contract

## Status and scope

This guide defines the implemented field controls and `FormErrorSummary`
exported from `@civicnest/ui`. `TextInput`, `TextArea`, `Select`, `Checkbox`,
`CheckboxGroup`, `RadioGroup`, `FormField`, `FormErrorSummary`, and their prop
types are public package-root exports.

The shared UI package will provide accessible, predictable rendering.
Resident Support or another owning service remains responsible for field
values, business rules, validation timing, submission, request state, and
whether/how recovery is safe. Components must not submit data or infer service
policy.

## Design decision: composable primitives, not a form controller

Choose low-level form and field primitives. Do not introduce a high-level
`Form`/`FormProvider` that owns field registration, values, validation,
submission, focus sequencing, or request state.

- **Consistency:** Shared controls establish native element choices,
  accessible label/description/error relationships, required and invalid
  semantics, and common focus behavior. A reusable summary defines the
  structure and predictable navigation to invalid controls.
- **Flexibility:** Services can use controlled or uncontrolled native fields,
  choose their own value model and validation timing, and compose only the
  controls their workflow needs. No generic abstraction assumes a municipal
  request model or a particular validation library.
- **Release independence:** A small presentational API has fewer dependencies
  on service workflows and can be versioned independently more safely than a
  form state machine. Services do not depend on a shared package to interpret
  their domain rules.
- **Compatibility risk:** Every named component and prop becomes a public
  contract once exported. The field names and props described below are now
  supported APIs; changing native element semantics, prop meaning,
  relationships, or focus behavior requires compatibility review. The
  summary's input shape and navigation behavior are compatibility commitments.

Avoid forwarding arbitrary props or allowing children to replace required
semantics. Add a prop only when it represents a stable, generic HTML/accessibility
need. Keep CSS classes, generated ID formats, token custom properties,
selectors, and DOM nesting beyond the documented elements private.

## Component contracts and types

The signatures below describe the supported field controls and summary.
`ReactNode` in a label, instruction, or message must contain
meaningful visible text. Do not use placeholder text as a label.

The shared prop shapes are based on native React element props so common HTML
attributes remain available without inventing parallel aliases:

```tsx
import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type TextInputType = "text" | "email" | "tel" | "url" | "search" | "password";

interface TextInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "type" | "style" | "aria-invalid"
> {
  label: ReactNode;
  type?: TextInputType;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

interface TextAreaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "children" | "style" | "aria-invalid"
> {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "style" | "aria-invalid"
> {
  label: ReactNode;
  children: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "type" | "style" | "aria-invalid"
> {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

interface FormOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

interface CheckboxGroupProps {
  id?: string;
  name?: string;
  label: ReactNode;
  options: readonly FormOption[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (value: readonly string[]) => void;
  required?: boolean;
  disabled?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
  minimumSelectionText?: ReactNode;
}

interface RadioGroupProps {
  id?: string;
  name: string;
  label: ReactNode;
  options: readonly FormOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

interface FormFieldProps {
  children: ReactNode;
}

interface FormErrorSummaryItem {
  fieldId: string;
  label: string;
  message: string;
}

interface FormErrorSummaryProps {
  heading: ReactNode;
  errors: readonly FormErrorSummaryItem[];
  id?: string;
  ref?: Ref<HTMLElement>;
}
```

In this supported API, `TextInput`, `TextArea`, `Select`, and `Checkbox`
otherwise preserve their corresponding native attributes, including
`name`, `required`, `disabled`, `readOnly` where native, and controlled or
uncontrolled value props. `aria-describedby` is accepted and merged with
generated description/error IDs; `aria-invalid` is derived from the supplied
`error` and is not caller-overridden. `FormOption.disabled` disables only the
corresponding choice. `required` on a radio group maps to native required
semantics for its radio options. A checkbox group has no native “at least one
checked” constraint. A required checkbox group shows its configurable
`requiredText` and associates `minimumSelectionText` (default
“Required. Select at least one option.”) as visible group guidance; it does not set
`aria-required` or native `required` on each checkbox. The owning service
performs minimum-selection validation. Group `description`/`error` IDs are
associated with each choice input. When a checkbox/radio group appears in an
error summary, the consumer supplies its `id` and uses that ID as the summary
item's `fieldId`; activating the summary link focuses the first enabled
option. The `FormErrorSummary` ref is the normal React ref contract for
focusing the section after it renders.

| Contract part                      | Native element(s)                                                                                    | Proposed public inputs and accessible contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TextInput`                        | `<input>` with a supported text-like `type` (`text`, `email`, `tel`, `url`, `search`, or `password`) | Native input props except `children`, `style`, and `aria-invalid`, plus required visible `label`; optional `id`, `description`, `error`, and `requiredText` (defaults to “Required”). A required field displays the marker and uses native `required`. Render a `<label htmlFor>` association. Do not silently add a placeholder or infer input purpose.                                                                                                                                                         |
| `TextArea`                         | `<textarea>`                                                                                         | Native textarea props except `children`, `style`, and `aria-invalid`, plus required visible `label`; optional `id`, `description`, `error`, and `requiredText` (defaults to “Required”). A required field displays the marker and uses native `required`. Preserve native multiline editing and keyboard behavior.                                                                                                                                                                                               |
| `Select`                           | `<select>` and native `<option>` children                                                            | Native select props except `style` and `aria-invalid`, plus required visible `label` and consumer-supplied `<option>` children; optional `id`, `description`, `error`, and `requiredText` (defaults to “Required”). A required select displays the marker and uses native `required`. The consumer owns option values, text, and any empty prompt option.                                                                                                                                                        |
| `Checkbox`                         | `<input type="checkbox">` associated with a `<label>`                                                | Native input props except `type`, `children`, `style`, and `aria-invalid`, plus required visible `label`; optional `id`, `description`, `error`, and `requiredText` (defaults to “Required”). A required checkbox displays the marker and uses native `required`, meaning this checkbox itself must be checked.                                                                                                                                                                                                  |
| `CheckboxGroup`                    | `<fieldset>`, `<legend>`, labelled checkbox inputs                                                   | Required visible group `label`/legend and a non-empty readonly option list (`value`, visible `label`); optional `id`, `name`, selected `value`s, `onChange`, `required`, `disabled`, `description`, `error`, `requiredText` (defaults to “Required”), and `minimumSelectionText` (defaults to “Required. Select at least one option.”). The visible instruction is associated with the group; no unsupported group `aria-required` or per-option native `required` is used. Service validates minimum selection. |
| `RadioGroup`                       | `<fieldset>`, `<legend>`, labelled `<input type="radio">` controls                                   | Required visible group `label`/legend, `name`, and non-empty readonly options (`value`, visible `label`); optional `id`, selected `value`, `onChange`, `required`, `disabled`, `description`, `error`, and `requiredText` (defaults to “Required”). Required displays the marker and maps to native required semantics for the radio options. Native arrow-key behavior is retained.                                                                                                                             |
| `FormField`                        | Non-interactive `<div>` wrapper                                                                      | Required `children`. Provides grouping/layout only and does not invent a label or ARIA role. It must not be used to replace a control's label association or a radio/checkbox group's `<fieldset>/<legend>`.                                                                                                                                                                                                                                                                                                     |
| Field instructions (`description`) | Visible `<p>` associated with the relevant control                                                   | Public control prop `description?: ReactNode`. Render meaningful visible guidance and include its generated ID in the control's `aria-describedby`. This is not a separately exported component or a caller-managed ID.                                                                                                                                                                                                                                                                                          |
| Field validation message (`error`) | Visible `<p>` associated with the relevant invalid control                                           | Public control prop `error?: ReactNode`; omit it when there is no current error. Render the message, set `aria-invalid="true"` on affected control(s), and include its generated ID in `aria-describedby`. It is not a separate export or a live region by default.                                                                                                                                                                                                                                              |
| `FormErrorSummary`                 | Named `<section>` with heading, list, and native anchors                                             | Required visible heading and readonly `errors` (`fieldId`, `label`, `message`). Each item links to the consumer-supplied control ID. Optional `id` and `ref`; the section is programmatically focusable with `tabIndex="-1"` for invalid-submit focus. Empty errors render no summary. It does not derive errors or validate fields.                                                                                                                                                                             |

`description` and `error` are the public API for field instructions and
validation messages; `FieldInstructions` and `FieldError` name internal
rendering responsibilities, not separately exported components. Each control
composes its own visible label, native control, instruction, and error text;
it creates the message IDs and applies the correct `aria-describedby`
relationship. Consumers do not manage those IDs. `FormField` adds optional
layout around already-composed fields; it does not invent a label or ARIA
relationship, and it must not replace a control's label or a group's
`<fieldset>/<legend>`.

### Common field contract

For controls that accept field-level `description` and `error`:

- `label` is required and visible. A `label` may be a string or `ReactNode`,
  but must provide a concise name. Placeholder content never substitutes for
  it.
- `id` is optional for ordinary use. When absent, the component generates a
  unique, stable-for-that-mounted-instance ID with React's `useId`. The
  generated string format is private and is not guaranteed stable across
  remounts, renders, or releases.
- Consumers must supply an explicit ID generated by their own `useId()` when
  another component must reference a control, particularly for an error
  summary item. Never hard-code duplicate IDs or depend on the format of a
  generated ID.
- The label is associated with a single input/select/textarea by `htmlFor`
  and matching `id`. A radio or checkbox group uses a native `<fieldset>` and
  `<legend>`; each choice has its own `<label>`.
- A supplied description and field error are rendered visibly. Their internal
  IDs are appended to `aria-describedby` in that order. Preserve existing
  `aria-describedby` values supplied by the consumer rather than replacing
  them. Omit the attribute when no descriptions/errors exist. Their generated
  IDs remain implementation details.
- `required` maps to the native `required` property for individual required
  controls and radio groups. Checkbox groups cannot express “one or more”
  using native `required` without changing the meaning; the group instead
  renders a visible `requiredText` marker and an associated
  `minimumSelectionText` instruction. The marker is hidden from the
  accessibility tree because it is redundant with native semantics for
  individual controls; a required checkbox group's associated instruction
  explicitly communicates “Required” and minimum selection. It does not set
  `aria-required` on the fieldset or `required` on each choice. The service
  validates the minimum selection. Every required control/group renders a
  visible marker (default “Required”); consumers supply localized wording
  through `requiredText` and, for required checkbox groups,
  `minimumSelectionText`. Do not rely on color or an unexplained asterisk.
- An error is visible text, sets `aria-invalid="true"` on the affected
  control(s), and is associated through `aria-describedby`. With no current
  error, omit `aria-invalid` or set it to `false`; do not pre-mark untouched
  fields invalid.
- Shared primitives do not choose when an error appears. The service supplies
  it after its chosen event (for example submit, blur, or an async response).
  Field errors are not individually `role="alert"` live regions by default;
  that avoids repeated assertive announcements as multiple fields update.

Do not expose generated instruction/error IDs as props unless an actual
cross-component relationship requires consumer control. The `id` on a
control, and IDs referenced by `FormErrorSummary`, are public only because
native label and in-page navigation relationships need a stable target.

## Validation and ownership

Client-side validation is immediate guidance: it can catch missing or
malformed values, explain expected formats, and help a person correct an
entry before submission. Services choose the rules, timing, localization,
field state, and whether a validation result is advisory or blocking.
Components only render the supplied state.

In these synthetic demonstrations, a service module may simulate
service-side validation and return field errors, but it does not contact or
stand in for an authoritative server. Client-side checks are not a trust or
integrity boundary. In a real production system, a caller can bypass or alter
browser code and requests. The authoritative service/server must independently
validate, authorize, and normalize every submitted value before acting on it.
Do not treat
`required`, `pattern`, disabled controls, hidden fields, TypeScript types, or
client error state as proof that a request is safe or valid. This workspace's
synthetic demonstrations send no requests and must not be described as
server-validated.

| Concern            | Shared component responsibility                                                                 | Service/host responsibility                                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Values and options | Render native controls and caller-provided labels/options.                                      | Own field values, option data, controlled/uncontrolled choice, and synthetic or production request model.                              |
| Validation         | Render `required`, `aria-invalid`, descriptions, and supplied error text consistently.          | Define business rules, validation source/timing, localization, cross-field rules, server/service validation, and stale-error clearing. |
| Submission         | Preserve native `<form>` and button semantics; provide generic busy/status feedback primitives. | Handle submit, prevent duplicate work, serialize/submit values, map authoritative errors to fields, and choose success behavior.       |
| Recovery           | Render a clearly named recovery control when asked.                                             | Decide whether retry is safe, idempotent, and appropriate; retain or restore values and request state.                                 |
| Focus              | Provide programmatic focus targets and valid label/description relationships.                   | Decide when to focus the summary, field, or result after a user action; avoid moving focus on initial render.                          |

## Form lifecycle and focus behavior

### Initial render

- Do not automatically focus the first field, form, or error summary on page
  load or component mount. Preserve the host's document focus order.
- Render a semantic `<form>` with an accessible purpose where needed; visible
  labels and fieldsets supply control names. Use native submit buttons and
  button types deliberately.
- Keep initial state free of validation errors unless the service is
  restoring a meaningful prior submission result.

### Invalid submission

- For a custom error summary and consistent invalid-submit behavior, the
  service may use `<form noValidate>` while still rendering native `required`
  (and other suitable native constraint) semantics. `noValidate` prevents
  browser popups from bypassing the service's submit handler; it does not
  remove the semantic `required` attribute.
- On submit, the service validates its current values, renders visible
  `FieldError`s and a `FormErrorSummary`, and sets `aria-invalid` only on
  currently invalid controls. Keep the entered values.
- After the summary has rendered, the service moves focus to its
  programmatically focusable section (via a ref). Do not focus it before
  content is present. The summary itself is not a live region by default:
  moving focus to its heading/content provides one coherent announcement and
  avoids duplicate announcement from both focus and `role="alert"`.
- Each summary entry is a native anchor to the affected control's explicit
  `fieldId`. On activation, the summary must scroll the target into view and
  move focus to it; do not rely on browser fragment navigation alone to focus
  form controls consistently. For a checkbox/radio group target, focus the
  first enabled option. The summary owns this generic navigation behavior; the
  service supplies the correct field ID and visible label/message.
- Field errors remain associated through `aria-describedby`; focusing a
  field lets assistive technology announce its label, invalid state, and
  description/error. Do not put an assertive live region on every field error
  by default.
- Once validation has focused the summary, ordinary edits may clear stale
  field errors and the summary, but must leave focus in the control the user
  is editing. Do not move focus again until a subsequent submit outcome
  requires it.
- For a single invalid field where no summary is shown, the service may focus
  that field directly after render. It must preserve the visible error and
  accessible description.

### Successful or asynchronous submission

- The service controls asynchronous state and preserves the user's entered
  values unless the workflow explicitly completes or resets.
- While pending, set `aria-busy="true"` on the form or relevant region, render
  visible pending text with the shared `LoadingIndicator`/`StatusMessage`,
  and mark the submit `ActionButton` busy/disabled to prevent duplicate
  activation. Keep its accessible name stable. Do not make a decorative
  spinner the only cue.
- On success, clear stale field errors and render a visible, meaningful
  `StatusMessage`. Keep focus stable unless the workflow removes the focused
  control or replaces the form; in that case, move focus to a stable result
  heading/container after it renders.
- On service/server validation failure, map authoritative field errors into
  the field contract and show a useful form-level result when relevant. Treat
  these errors separately from immediate client-side guidance; never imply
  that client checks replace authoritative validation.
- On recoverable transport or service failure, show a visible failure message
  and a separately operable retry action (for example, `FailureFeedback`).
  The service owns retry eligibility/idempotency and pending state. Retain
  entered data where safe, prevent duplicate submissions while retrying, and
  restore focus to a stable, named result/form region if the retry action is
  removed. Retrying occurs only after explicit user activation; do not
  automatically retry a non-idempotent operation.
- If editing the form is also a correction path, clear failure feedback that
  no longer describes the edited submission. Keep focus in the edited
  control; the next submit is a new explicit attempt, not an automatic retry.
- A normal submission failure does not move focus away from the submit control.
  A normal success keeps focus stable while the submit control remains. If a
  retry succeeds and its recovery control disappears, the service may move
  focus to a named result region after it renders.

## Compatibility, verification, and implementation gate

The field controls and `FormErrorSummary` in this guide are implemented and
exported. Before changing their contracts:

1. Review exact names, props, native elements, and generated-ID relationship
   behavior with the platform contract owner and at least one service owner.
2. Implement and export deliberate named symbols from `@civicnest/ui`; add
   each symbol and its compatibility commitment to `docs/public-contracts.md`.
3. Add a consumer fixture importing only the package root and compile it with
   `pnpm contracts`.
4. Keep focused Testing Library coverage for field label/name, required and
   invalid semantics, descriptions/errors, keyboard operation, and focus;
   cover summary navigation, pending state, duplicate prevention, success,
   failure, and retry.
5. Run `pnpm contracts`, `pnpm test`, and `pnpm check`. Before release, manually
   verify visible labels/errors, focus order and recovery, announcements, error
   summary navigation, and narrow/wide wrapping in supported browsers and
   assistive technologies.

Quick checks: `pnpm exec vitest run packages/ui/forms.test.tsx` verifies
accessible names/descriptions, native required state, summary links and group
focus, choice-group operation, and visible focus styling. `pnpm exec vitest run
services/resident-support/index.test.tsx` exercises invalid focus, pending and
duplicate-submit behavior, success, failure, and retry with explicitly
controlled promises rather than timer delays; it also checks that correction
and ordinary success retain focus while editing clears stale failure feedback.
`pnpm contracts` confirms that
the public exports are documented and consumer fixtures import only approved
package roots.

### Browser and assistive-technology release check

Automated DOM tests verify rendered semantics and scripted focus changes, but
they cannot establish how real browsers scroll focused controls or how a
specific screen reader/browser combination announces a focused summary, field
errors, live progress, success, and failure. jsdom does not implement full
browser focus, scrolling, constraint-validation, or assistive-technology
behavior. Before release, manually use keyboard-only navigation and the
supported browser/screen-reader combinations to confirm that invalid submit
focuses the summary once, each summary link moves to the correct enabled
control, ordinary typing does not move focus, pending/success/failure are
announced meaningfully, and retry leaves focus in a predictable place.

### Browser verification record

Reviewed the synthetic field harness in the integrated Chromium browser on
2026-11-30 at 320×900 and 1280×900 CSS pixels. The temporary harness imported
only `@civicnest/ui` components and consumer-owned synthetic labels/options;
it was removed after inspection.

| Viewport | Layout and readability                                                                                                                                                                                                                                                                                                                     | Keyboard and interaction                                                                                                                                                                                                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 320×900  | Document width matched the 305px layout viewport (the 15px difference from the 320px browser viewport was the vertical scrollbar); no horizontal overflow. Text controls were 247px wide and checkbox/radio controls 20px wide. Long labels wrapped; descriptions and validation messages stayed within their containers without clipping. | Tab reached text input, text area, select, individual checkbox, both checkbox-group choices, and the radio group. Each focused control had a visible 3px solid `#005fcc` outline in the viewport. Typing, select arrow navigation, Space checkbox activation, and radio arrow navigation changed the expected values/states. |
| 1280×900 | Document width matched the 1265px layout viewport; no horizontal overflow or clipped field content. The card and all messages fit the wide layout; choice controls remained compact at 20px. Long labels remained readable.                                                                                                                | The same Tab sequence and keyboard operations succeeded. Every focused field displayed the 3px solid `#005fcc` outline; focus remained visible on the selected radio.                                                                                                                                                        |

Automated verification on the same change: `pnpm check` passed lint,
dependency-boundary checks, public-contract and consumer type checks, all 38
tests, formatting, TypeScript build checks, and the production Vite build.
The focused command `pnpm exec vitest run packages/ui/forms.test.tsx` passed
all five tests, including choice sizing at 320px and 1280px.
