import { useId, type CSSProperties, type ReactNode } from "react";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";
export {
  Checkbox,
  CheckboxGroup,
  FormErrorSummary,
  FormField,
  RadioGroup,
  Select,
  TextArea,
  TextInput,
} from "./forms";
export type {
  CheckboxGroupProps,
  CheckboxProps,
  FormErrorSummaryItem,
  FormErrorSummaryProps,
  FormFieldProps,
  FormOption,
  RadioGroupProps,
  SelectProps,
  TextAreaProps,
  TextInputProps,
  TextInputType,
} from "./forms";
export {
  ActionButton,
  ActionLink,
  AlertMessage,
  EmptyState,
  FailureFeedback,
  LoadingIndicator,
  StatusMessage,
} from "./actions";
export type {
  ActionButtonProps,
  ActionLinkProps,
  AlertMessageProps,
  EmptyStateProps,
  FailureFeedbackProps,
  LoadingIndicatorProps,
  StatusMessageProps,
} from "./actions";
import { Heading, type HeadingLevel } from "./structural";
export {
  ContentRegion,
  Heading,
  MainContent,
  PageLayout,
  ResponsiveFormGrid,
  SiteNavigation,
  SkipNavigation,
} from "./structural";
export type {
  ContentRegionProps,
  HeadingLevel,
  HeadingProps,
  MainContentProps,
  PageLayoutProps,
  ResponsiveFormGridProps,
  SiteNavigationItem,
  SiteNavigationProps,
  SkipNavigationProps,
} from "./structural";

type ServiceCardStyle = CSSProperties & {
  [key: `--cn-${string}`]: string;
};

export interface ServiceCardProps {
  title: string;
  description: string;
  headingLevel?: HeadingLevel;
  children?: ReactNode;
  spanFullWidth?: boolean;
}

export function ServiceCard({
  title,
  description,
  headingLevel = 2,
  children,
  spanFullWidth = false,
}: ServiceCardProps) {
  const headingId = useId();
  const descriptionId = useId();
  const cardStyle: ServiceCardStyle = {
    backgroundColor: civicNestSemanticTokenTaxonomy.color.surface.card,
    border: `1px solid ${civicNestSemanticTokenTaxonomy.color.border.emphasis}`,
    borderRadius: civicNestSemanticTokenTaxonomy.sizing.radius.card,
    color: civicNestSemanticTokenTaxonomy.color.text.primary,
    minWidth: 0,
    overflowWrap: "anywhere",
    "--cn-responsive-card-inset-compact":
      civicNestSemanticTokenTaxonomy.responsive.inset.cardCompact,
    "--cn-responsive-card-inset-wide":
      civicNestSemanticTokenTaxonomy.responsive.inset.cardWide,
    "--cn-color-action-text": civicNestSemanticTokenTaxonomy.color.action.text,
    "--cn-color-action-surface":
      civicNestSemanticTokenTaxonomy.color.action.surface,
    "--cn-color-action-border":
      civicNestSemanticTokenTaxonomy.color.action.border,
    "--cn-color-action-hover-surface":
      civicNestSemanticTokenTaxonomy.interaction.hover.surface,
    "--cn-color-action-active-surface":
      civicNestSemanticTokenTaxonomy.interaction.active.surface,
    "--cn-color-disabled-text":
      civicNestSemanticTokenTaxonomy.color.disabled.text,
    "--cn-color-disabled-surface":
      civicNestSemanticTokenTaxonomy.color.disabled.surface,
    "--cn-color-disabled-border":
      civicNestSemanticTokenTaxonomy.color.disabled.border,
    "--cn-color-success-text":
      civicNestSemanticTokenTaxonomy.color.state.success,
    "--cn-color-success-surface":
      civicNestSemanticTokenTaxonomy.color.state.successSurface,
    "--cn-color-success-border":
      civicNestSemanticTokenTaxonomy.color.state.successBorder,
    "--cn-color-warning-text":
      civicNestSemanticTokenTaxonomy.color.state.warning,
    "--cn-color-warning-surface":
      civicNestSemanticTokenTaxonomy.color.state.warningSurface,
    "--cn-color-warning-border":
      civicNestSemanticTokenTaxonomy.color.state.warningBorder,
    "--cn-color-error-text": civicNestSemanticTokenTaxonomy.color.state.error,
    "--cn-color-error-surface":
      civicNestSemanticTokenTaxonomy.color.state.errorSurface,
    "--cn-color-error-border":
      civicNestSemanticTokenTaxonomy.color.state.errorBorder,
    "--cn-color-validation-error-text":
      civicNestSemanticTokenTaxonomy.color.validation.error,
    "--cn-color-validation-error-surface":
      civicNestSemanticTokenTaxonomy.color.validation.errorSurface,
    "--cn-color-validation-error-border":
      civicNestSemanticTokenTaxonomy.color.validation.errorBorder,
    "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
    "--cn-focus-ring-width": civicNestSemanticTokenTaxonomy.focus.ring.width,
    "--cn-focus-ring-offset": civicNestSemanticTokenTaxonomy.focus.ring.offset,
  };

  return (
    <article
      className={
        spanFullWidth ? "service-card service-card--full-width" : "service-card"
      }
      aria-describedby={descriptionId}
      aria-labelledby={headingId}
      style={cardStyle}
    >
      <Heading id={headingId} level={headingLevel}>
        {title}
      </Heading>
      <p id={descriptionId}>{description}</p>
      {children}
    </article>
  );
}
