import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
  useId,
} from "react";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";
import { Heading, type HeadingLevel } from "./structural";

type ComponentStyle = CSSProperties & {
  [key: `--cn-${string}`]: string;
};

function getActionStyle(): ComponentStyle {
  return {
    "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
    "--cn-focus-ring-width": civicNestSemanticTokenTaxonomy.focus.ring.width,
    "--cn-focus-ring-offset": civicNestSemanticTokenTaxonomy.focus.ring.offset,
    "--cn-action-text": civicNestSemanticTokenTaxonomy.color.action.text,
    "--cn-action-surface": civicNestSemanticTokenTaxonomy.color.action.surface,
    "--cn-action-border": civicNestSemanticTokenTaxonomy.color.action.border,
    "--cn-action-hover-surface":
      civicNestSemanticTokenTaxonomy.interaction.hover.surface,
    "--cn-action-active-surface":
      civicNestSemanticTokenTaxonomy.interaction.active.surface,
    "--cn-action-link": civicNestSemanticTokenTaxonomy.color.emphasis.primary,
    "--cn-disabled-text": civicNestSemanticTokenTaxonomy.color.disabled.text,
    "--cn-disabled-surface":
      civicNestSemanticTokenTaxonomy.color.disabled.surface,
    "--cn-disabled-border":
      civicNestSemanticTokenTaxonomy.color.disabled.border,
  };
}

function getFeedbackStyle(): ComponentStyle {
  return {
    "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
    "--cn-focus-ring-width": civicNestSemanticTokenTaxonomy.focus.ring.width,
    "--cn-focus-ring-offset": civicNestSemanticTokenTaxonomy.focus.ring.offset,
    "--cn-feedback-success-text":
      civicNestSemanticTokenTaxonomy.color.state.success,
    "--cn-feedback-success-surface":
      civicNestSemanticTokenTaxonomy.color.state.successSurface,
    "--cn-feedback-success-border":
      civicNestSemanticTokenTaxonomy.color.state.successBorder,
    "--cn-feedback-error-text":
      civicNestSemanticTokenTaxonomy.color.state.error,
    "--cn-feedback-error-surface":
      civicNestSemanticTokenTaxonomy.color.state.errorSurface,
    "--cn-feedback-error-border":
      civicNestSemanticTokenTaxonomy.color.state.errorBorder,
    "--cn-feedback-neutral-text":
      civicNestSemanticTokenTaxonomy.color.text.primary,
    "--cn-feedback-neutral-surface":
      civicNestSemanticTokenTaxonomy.color.surface.card,
    "--cn-feedback-neutral-border":
      civicNestSemanticTokenTaxonomy.color.border.subtle,
    "--cn-feedback-neutral-muted":
      civicNestSemanticTokenTaxonomy.color.text.muted,
  };
}

export interface ActionButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "style"
> {
  children: ReactNode;
  busy?: boolean;
}

export function ActionButton({
  busy = false,
  children,
  className,
  disabled = false,
  type = "button",
  ...buttonProps
}: ActionButtonProps) {
  const isDisabled = disabled || busy;

  return (
    <button
      {...buttonProps}
      aria-busy={busy || undefined}
      className={["cn-action-button", className].filter(Boolean).join(" ")}
      disabled={isDisabled}
      style={getActionStyle()}
      type={type}
    >
      {children}
    </button>
  );
}

export interface ActionLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "children" | "href" | "style"
> {
  href: string;
  children: ReactNode;
}

export function ActionLink({
  children,
  className,
  ...linkProps
}: ActionLinkProps) {
  return (
    <a
      {...linkProps}
      className={["cn-action-link", className].filter(Boolean).join(" ")}
      style={getActionStyle()}
    >
      {children}
    </a>
  );
}

export interface StatusMessageProps {
  children: ReactNode;
  tone?: "neutral" | "success";
}

export function StatusMessage({
  children,
  tone = "neutral",
}: StatusMessageProps) {
  return (
    <div
      aria-atomic="true"
      className={`cn-status-message cn-status-message--${tone}`}
      role="status"
      style={getFeedbackStyle()}
    >
      {children}
    </div>
  );
}

export interface AlertMessageProps {
  id?: string;
  children: ReactNode;
}

export function AlertMessage({ id, children }: AlertMessageProps) {
  return (
    <div
      aria-atomic="true"
      className="cn-alert-message"
      id={id}
      role="alert"
      style={getFeedbackStyle()}
    >
      {children}
    </div>
  );
}

export interface LoadingIndicatorProps {
  children: ReactNode;
  active?: boolean;
  ariaBusy?: boolean;
}

export function LoadingIndicator({
  active = true,
  ariaBusy = true,
  children,
}: LoadingIndicatorProps) {
  return (
    <div
      aria-atomic="true"
      aria-busy={ariaBusy || undefined}
      aria-live="polite"
      className={[
        "cn-loading-indicator",
        active ? undefined : "cn-loading-indicator--inactive",
      ]
        .filter(Boolean)
        .join(" ")}
      role="status"
      style={getFeedbackStyle()}
    >
      {active ? (
        <span aria-hidden="true" className="cn-loading-indicator__spinner" />
      ) : null}
      <span>{active ? children : null}</span>
    </div>
  );
}

export interface EmptyStateProps {
  title: string;
  description: string;
  headingLevel?: HeadingLevel;
  children?: ReactNode;
}

export function EmptyState({
  title,
  description,
  headingLevel = 3,
  children,
}: EmptyStateProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="cn-empty-state"
      style={getFeedbackStyle()}
    >
      <Heading id={headingId} level={headingLevel}>
        {title}
      </Heading>
      <p>{description}</p>
      {children}
    </section>
  );
}

export interface FailureFeedbackProps {
  message: string;
  recoveryLabel: string;
  onRecover: () => void;
  recoveryDisabled?: boolean;
  recoveryBusy?: boolean;
}

export function FailureFeedback({
  message,
  recoveryLabel,
  onRecover,
  recoveryBusy = false,
  recoveryDisabled = false,
}: FailureFeedbackProps) {
  return (
    <div className="cn-failure-feedback">
      <AlertMessage>{message}</AlertMessage>
      <ActionButton
        busy={recoveryBusy}
        disabled={recoveryDisabled}
        onClick={onRecover}
      >
        {recoveryLabel}
      </ActionButton>
    </div>
  );
}
