import { Component, type ReactNode } from "react";
import { ActionLink, Heading } from "@civicnest/ui";

interface ServiceModuleBoundaryProps {
  children: ReactNode;
}

interface ServiceModuleBoundaryState {
  hasError: boolean;
}

function ServiceModuleFallback() {
  return (
    <section
      aria-labelledby="resident-support-unavailable-heading"
      className="service-module-fallback"
      role="alert"
    >
      <Heading id="resident-support-unavailable-heading" level={3}>
        Resident support is temporarily unavailable
      </Heading>
      <p>
        The missed-bin demonstration cannot be displayed. No report information
        is available here. You can continue to other available services.
      </p>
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

  static getDerivedStateFromError(): ServiceModuleBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) return <ServiceModuleFallback />;
    return this.props.children;
  }
}
