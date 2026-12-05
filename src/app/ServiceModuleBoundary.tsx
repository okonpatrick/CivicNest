import { Component, useId, type ReactNode } from "react";
import { ActionLink, Heading } from "@civicnest/ui";

interface ServiceModuleBoundaryProps {
  children: ReactNode;
  unavailableTitle?: string;
  unavailableMessage?: string;
}

interface ServiceModuleBoundaryState {
  hasError: boolean;
}

function ServiceModuleFallback({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="service-module-fallback"
      role="alert"
    >
      <Heading id={headingId} level={3}>
        {title}
      </Heading>
      <p>{message}</p>
      <ActionLink href="#available-services">
        Return to available services
      </ActionLink>
    </section>
  );
}

export class ServiceModuleBoundary extends Component<
  ServiceModuleBoundaryProps,
  ServiceModuleBoundaryState
> {
  override state: ServiceModuleBoundaryState = { hasError: false };

  static defaultProps = {
    unavailableTitle: "Resident support is temporarily unavailable",
    unavailableMessage:
      "The missed-bin demonstration cannot be displayed. No report information is available here. You can continue to other available services.",
  };

  static getDerivedStateFromError(): ServiceModuleBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError)
      return (
        <ServiceModuleFallback
          title={
            this.props.unavailableTitle ?? "Service temporarily unavailable"
          }
          message={
            this.props.unavailableMessage ??
            "This service example cannot be displayed. You can continue to other available services."
          }
        />
      );
    return this.props.children;
  }
}
