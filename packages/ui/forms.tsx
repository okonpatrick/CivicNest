import {
  useId,
  type ChangeEvent,
  type CSSProperties,
  type InputHTMLAttributes,
  type MouseEvent,
  type Ref,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";
import { Heading, type HeadingLevel } from "./structural";

type FormStyle = CSSProperties & {
  [key: `--cn-${string}`]: string;
};

interface FieldIds {
  describedBy?: string;
  descriptionId?: string;
  errorId?: string;
  invalid: boolean;
}

function isPresent(content: ReactNode): boolean {
  return content !== undefined && content !== null && content !== false;
}

function getFieldIds(
  generatedId: string,
  description: ReactNode,
  error: ReactNode,
  describedBy?: string,
): FieldIds {
  const descriptionId = isPresent(description)
    ? `${generatedId}-description`
    : undefined;
  const errorId = isPresent(error) ? `${generatedId}-error` : undefined;
  const ids = [
    ...(describedBy?.split(/\s+/) ?? []),
    descriptionId,
    errorId,
  ].filter((value): value is string => Boolean(value));

  return {
    ...(ids.length > 0
      ? { describedBy: Array.from(new Set(ids)).join(" ") }
      : {}),
    ...(descriptionId ? { descriptionId } : {}),
    ...(errorId ? { errorId } : {}),
    invalid: errorId !== undefined,
  };
}

function getFormStyle(): FormStyle {
  const tokens = civicNestSemanticTokenTaxonomy;
  return {
    "--cn-field-text": tokens.color.text.primary,
    "--cn-field-muted-text": tokens.color.text.muted,
    "--cn-field-surface": tokens.color.action.surface,
    "--cn-field-border": tokens.color.border.subtle,
    "--cn-field-error-text": tokens.color.validation.error,
    "--cn-field-error-surface": tokens.color.validation.errorSurface,
    "--cn-field-error-border": tokens.color.validation.errorBorder,
    "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
    "--cn-focus-ring-width": tokens.focus.ring.width,
    "--cn-focus-ring-offset": tokens.focus.ring.offset,
  };
}

function joinClassNames(...classNames: Array<string | undefined>): string {
  return classNames.filter(Boolean).join(" ");
}

function RequiredIndicator({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="cn-form-field__required">
      ({children})
    </span>
  );
}

export type TextInputType =
  "text" | "email" | "tel" | "url" | "search" | "password";

export interface TextInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "type" | "style" | "aria-invalid"
> {
  label: ReactNode;
  type?: TextInputType;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

export function TextInput({
  label,
  type = "text",
  description,
  error,
  requiredText = "Required",
  required,
  id,
  className,
  "aria-describedby": describedBy,
  ...inputProps
}: TextInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const ids = getFieldIds(generatedId, description, error, describedBy);

  return (
    <div className="cn-form-field" style={getFormStyle()}>
      <label className="cn-form-field__label" htmlFor={controlId}>
        {label}
        {required ? (
          <RequiredIndicator>{requiredText}</RequiredIndicator>
        ) : null}
      </label>
      {isPresent(description) ? (
        <p className="cn-form-field__description" id={ids.descriptionId}>
          {description}
        </p>
      ) : null}
      <input
        {...inputProps}
        aria-describedby={ids.describedBy}
        aria-invalid={ids.invalid || undefined}
        className={joinClassNames("cn-form-field__input", className)}
        id={controlId}
        required={required}
        type={type}
      />
      {isPresent(error) ? (
        <p className="cn-form-field__error" id={ids.errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface TextAreaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "children" | "style" | "aria-invalid"
> {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

export function TextArea({
  label,
  description,
  error,
  requiredText = "Required",
  required,
  id,
  className,
  "aria-describedby": describedBy,
  ...textareaProps
}: TextAreaProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const ids = getFieldIds(generatedId, description, error, describedBy);

  return (
    <div className="cn-form-field" style={getFormStyle()}>
      <label className="cn-form-field__label" htmlFor={controlId}>
        {label}
        {required ? (
          <RequiredIndicator>{requiredText}</RequiredIndicator>
        ) : null}
      </label>
      {isPresent(description) ? (
        <p className="cn-form-field__description" id={ids.descriptionId}>
          {description}
        </p>
      ) : null}
      <textarea
        {...textareaProps}
        aria-describedby={ids.describedBy}
        aria-invalid={ids.invalid || undefined}
        className={joinClassNames("cn-form-field__input", className)}
        id={controlId}
        required={required}
      />
      {isPresent(error) ? (
        <p className="cn-form-field__error" id={ids.errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "style" | "aria-invalid"
> {
  label: ReactNode;
  children: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

export function Select({
  label,
  children,
  description,
  error,
  requiredText = "Required",
  required,
  id,
  className,
  "aria-describedby": describedBy,
  ...selectProps
}: SelectProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const ids = getFieldIds(generatedId, description, error, describedBy);

  return (
    <div className="cn-form-field" style={getFormStyle()}>
      <label className="cn-form-field__label" htmlFor={controlId}>
        {label}
        {required ? (
          <RequiredIndicator>{requiredText}</RequiredIndicator>
        ) : null}
      </label>
      {isPresent(description) ? (
        <p className="cn-form-field__description" id={ids.descriptionId}>
          {description}
        </p>
      ) : null}
      <select
        {...selectProps}
        aria-describedby={ids.describedBy}
        aria-invalid={ids.invalid || undefined}
        className={joinClassNames("cn-form-field__input", className)}
        id={controlId}
        required={required}
      >
        {children}
      </select>
      {isPresent(error) ? (
        <p className="cn-form-field__error" id={ids.errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "type" | "style" | "aria-invalid"
> {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  requiredText?: ReactNode;
}

export function Checkbox({
  label,
  description,
  error,
  requiredText = "Required",
  required,
  id,
  className,
  "aria-describedby": describedBy,
  ...inputProps
}: CheckboxProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const ids = getFieldIds(generatedId, description, error, describedBy);

  return (
    <div className="cn-form-field cn-form-field--choice" style={getFormStyle()}>
      <div className="cn-form-choice">
        <input
          {...inputProps}
          aria-describedby={ids.describedBy}
          aria-invalid={ids.invalid || undefined}
          className={joinClassNames("cn-form-choice__input", className)}
          id={controlId}
          required={required}
          type="checkbox"
        />
        <label className="cn-form-choice__label" htmlFor={controlId}>
          {label}
          {required ? (
            <RequiredIndicator>{requiredText}</RequiredIndicator>
          ) : null}
        </label>
      </div>
      {isPresent(description) ? (
        <p className="cn-form-field__description" id={ids.descriptionId}>
          {description}
        </p>
      ) : null}
      {isPresent(error) ? (
        <p className="cn-form-field__error" id={ids.errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface FormOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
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

export function CheckboxGroup({
  id,
  name,
  label,
  options,
  value,
  defaultValue,
  onChange,
  required,
  disabled,
  description,
  error,
  requiredText = "Required",
  minimumSelectionText = "Required. Select at least one option.",
}: CheckboxGroupProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const groupDescription =
    required && minimumSelectionText ? (
      <>
        {isPresent(description) ? <>{description} </> : null}
        {minimumSelectionText}
      </>
    ) : (
      description
    );
  const ids = getFieldIds(generatedId, groupDescription, error);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const fieldset = event.currentTarget.closest("fieldset");
    const selectedValues = Array.from(
      fieldset?.querySelectorAll<HTMLInputElement>(
        'input[type="checkbox"]:checked',
      ) ?? [],
      (input) => input.value,
    );
    onChange?.(selectedValues);
  }

  return (
    <fieldset
      aria-describedby={ids.describedBy}
      aria-invalid={ids.invalid || undefined}
      className="cn-form-group"
      id={groupId}
      style={getFormStyle()}
    >
      <legend className="cn-form-field__label">
        {label}
        {required ? (
          <RequiredIndicator>{requiredText}</RequiredIndicator>
        ) : null}
      </legend>
      {isPresent(groupDescription) ? (
        <p className="cn-form-field__description" id={ids.descriptionId}>
          {groupDescription}
        </p>
      ) : null}
      <div className="cn-form-group__options">
        {options.map((option, index) => {
          const optionId = `${generatedId}-option-${index}`;
          return (
            <div className="cn-form-choice" key={option.value}>
              <input
                aria-describedby={ids.describedBy}
                aria-invalid={ids.invalid || undefined}
                checked={value?.includes(option.value)}
                className="cn-form-choice__input"
                defaultChecked={
                  value === undefined && defaultValue?.includes(option.value)
                }
                disabled={disabled || option.disabled}
                id={optionId}
                name={name}
                onChange={handleChange}
                type="checkbox"
                value={option.value}
              />
              <label className="cn-form-choice__label" htmlFor={optionId}>
                {option.label}
              </label>
            </div>
          );
        })}
      </div>
      {isPresent(error) ? (
        <p className="cn-form-field__error" id={ids.errorId}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export interface RadioGroupProps {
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

export function RadioGroup({
  id,
  name,
  label,
  options,
  value,
  defaultValue,
  onChange,
  required,
  disabled,
  description,
  error,
  requiredText = "Required",
}: RadioGroupProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const ids = getFieldIds(generatedId, description, error);

  return (
    <fieldset
      aria-describedby={ids.describedBy}
      aria-invalid={ids.invalid || undefined}
      className="cn-form-group"
      id={groupId}
      style={getFormStyle()}
    >
      <legend className="cn-form-field__label">
        {label}
        {required ? (
          <RequiredIndicator>{requiredText}</RequiredIndicator>
        ) : null}
      </legend>
      {isPresent(description) ? (
        <p className="cn-form-field__description" id={ids.descriptionId}>
          {description}
        </p>
      ) : null}
      <div className="cn-form-group__options">
        {options.map((option, index) => {
          const optionId = `${generatedId}-option-${index}`;
          return (
            <div className="cn-form-choice" key={option.value}>
              <input
                aria-describedby={ids.describedBy}
                aria-invalid={ids.invalid || undefined}
                {...(value === undefined
                  ? {
                      defaultChecked: defaultValue === option.value,
                    }
                  : {
                      checked: value === option.value,
                    })}
                className="cn-form-choice__input"
                disabled={disabled || option.disabled}
                id={optionId}
                name={name}
                onChange={(event) => onChange?.(event.currentTarget.value)}
                required={required}
                type="radio"
                value={option.value}
              />
              <label className="cn-form-choice__label" htmlFor={optionId}>
                {option.label}
              </label>
            </div>
          );
        })}
      </div>
      {isPresent(error) ? (
        <p className="cn-form-field__error" id={ids.errorId}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export interface FormFieldProps {
  children: ReactNode;
}

export interface FormErrorSummaryItem {
  fieldId: string;
  label: string;
  message: string;
}

export interface FormErrorSummaryProps {
  heading: ReactNode;
  errors: readonly FormErrorSummaryItem[];
  headingLevel?: HeadingLevel;
  id?: string;
  ref?: Ref<HTMLElement>;
}

export function FormErrorSummary({
  heading,
  errors,
  headingLevel = 2,
  id,
  ref,
}: FormErrorSummaryProps) {
  const headingId = useId();

  if (errors.length === 0) {
    return null;
  }

  function focusErrorTarget(
    event: MouseEvent<HTMLAnchorElement>,
    fieldId: string,
  ) {
    const target = document.getElementById(fieldId);
    if (!(target instanceof HTMLElement)) {
      return;
    }

    event.preventDefault();
    const selector =
      "input:not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled)";
    const focusTarget = target.matches(selector)
      ? target
      : (target.querySelector<HTMLElement>(selector) ??
        (target.hasAttribute("tabindex") ? target : undefined));

    if (focusTarget) {
      focusTarget.scrollIntoView?.({ block: "center" });
      focusTarget.focus();
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="cn-form-error-summary"
      id={id}
      ref={ref}
      style={getFormStyle()}
      tabIndex={-1}
    >
      <Heading id={headingId} level={headingLevel}>
        {heading}
      </Heading>
      <ul>
        {errors.map(({ fieldId, label, message }) => (
          <li key={fieldId}>
            <a
              href={`#${fieldId}`}
              onClick={(event) => focusErrorTarget(event, fieldId)}
            >
              {label}: {message}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FormField({ children }: FormFieldProps) {
  return (
    <div className="cn-form-layout" style={getFormStyle()}>
      {children}
    </div>
  );
}
