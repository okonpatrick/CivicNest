import { useState } from "react";
import {
  ActionButton,
  ContentRegion,
  Heading,
  MainContent,
  PageLayout,
  ServiceCard,
  SiteNavigation,
  SkipNavigation,
  StatusMessage,
} from "@civicnest/ui";

export function ComponentPackageCompatibilityConsumer() {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <PageLayout>
      <SkipNavigation targetId="compatibility-main">
        Skip to compatibility example
      </SkipNavigation>
      <SiteNavigation
        label="Compatibility example sections"
        items={[{ href: "#compatibility-section", label: "Example section" }]}
      />
      <MainContent id="compatibility-main">
        <Heading level={1}>Shared component consumer</Heading>
        <ContentRegion
          id="compatibility-section"
          labelledBy="compatibility-section-heading"
        >
          <Heading id="compatibility-section-heading" level={2}>
            Supported public exports
          </Heading>
          <ServiceCard
            title="Compatibility example"
            description="Synthetic package-root consumer."
          >
            <ActionButton onClick={() => setConfirmed(true)}>
              Confirm synthetic state
            </ActionButton>
            {confirmed ? (
              <StatusMessage tone="success">
                The public component contract is available.
              </StatusMessage>
            ) : null}
          </ServiceCard>
        </ContentRegion>
      </MainContent>
    </PageLayout>
  );
}
