import type { CSSProperties } from "react";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";
import {
  ActionLink,
  ContentRegion,
  Heading,
  MainContent,
  PageLayout,
  SiteNavigation,
  SkipNavigation,
} from "@civicnest/ui";
import { CommunityServicesModule } from "@civicnest/community-services";
import { PermitsModule } from "@civicnest/permits";
import { ResidentSupportModule } from "@civicnest/resident-support";
import { demoReleaseInformation } from "./demo-release";
import { ServiceModuleBoundary } from "./ServiceModuleBoundary";

type ResponsiveLayoutStyle = CSSProperties & {
  [key: `--cn-responsive-${string}`]: string;
};

type TokenDemoStyle = CSSProperties & {
  [key: `--cn-demo-${string}`]: string;
};

interface AppProps {
  appName: string;
}

export default function App({ appName }: AppProps) {
  const responsiveStyle: ResponsiveLayoutStyle = {
    "--cn-responsive-card-minimum":
      civicNestSemanticTokenTaxonomy.responsive.sizing.cardMinimum,
  };
  const demoTokens = [
    {
      label: "Canvas",
      value: civicNestSemanticTokenTaxonomy.color.surface.canvas,
    },
    {
      label: "Card",
      value: civicNestSemanticTokenTaxonomy.color.surface.card,
    },
    {
      label: "Light-surface focus",
      value: civicNestFocusRingTokens.colorOnLightSurface,
    },
    {
      label: "Dark-surface focus",
      value: civicNestFocusRingTokens.colorOnDarkSurface,
    },
    {
      label: "Error",
      value: civicNestSemanticTokenTaxonomy.color.state.error,
    },
    {
      label: "Success",
      value: civicNestSemanticTokenTaxonomy.color.state.success,
    },
  ];
  const tokenDemoStyle: TokenDemoStyle = {
    "--cn-demo-surface": civicNestSemanticTokenTaxonomy.color.surface.card,
    "--cn-demo-text": civicNestSemanticTokenTaxonomy.color.text.primary,
    "--cn-demo-muted": civicNestSemanticTokenTaxonomy.color.text.muted,
    "--cn-demo-border": civicNestSemanticTokenTaxonomy.color.border.subtle,
  };

  return (
    <PageLayout>
      <SkipNavigation targetId="main-content">
        Skip to main content
      </SkipNavigation>
      <SiteNavigation
        label="Page sections"
        items={[
          { href: "#token-reference", label: "Shared token reference" },
          { href: "#available-services", label: "Available services" },
        ]}
      />
      <MainContent id="main-content">
        <div className="welcome" style={responsiveStyle}>
          <p className="welcome__eyebrow">A stronger community starts here</p>
          <Heading level={1}>Welcome to {appName}</Heading>
          <p className="welcome__description">
            Your home for discovering and connecting with local services.
          </p>
          <p className="welcome__note">
            Synthetic demonstration only. Actions update local sample states; no
            service requests are sent.
          </p>
          <ActionLink href="#available-services">
            Browse available services
          </ActionLink>
          <ContentRegion id="token-reference" labelledBy="token-demo-heading">
            <div className="token-demo" style={tokenDemoStyle}>
              <Heading id="token-demo-heading" level={2}>
                Shared token and release reference
              </Heading>
              <p>
                Compare the sample swatches with the service cards below. Use
                Tab to inspect visible keyboard focus; press Enter to exercise
                sample loading, retry, and validation states. Resize the
                viewport to compare the responsive card layout.
              </p>
              <ul
                className="token-demo__swatches"
                aria-label="Shared token samples"
              >
                {demoTokens.map(({ label, value }) => (
                  <li className="token-demo__swatch" key={label}>
                    <span
                      className="token-demo__color"
                      aria-hidden="true"
                      style={{ backgroundColor: value }}
                    />
                    <span>
                      <strong>{label}</strong>
                      <code>{value}</code>
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="token-demo__versions">
                <div>
                  <dt>Shared UI package</dt>
                  <dd>
                    {demoReleaseInformation.sharedUiPackage.name}:{" "}
                    {demoReleaseInformation.sharedUiPackage.version}
                  </dd>
                </div>
                <div>
                  <dt>Shared token package</dt>
                  <dd>
                    {demoReleaseInformation.sharedTokenPackage.name}:{" "}
                    {demoReleaseInformation.sharedTokenPackage.version}
                  </dd>
                </div>
                <div>
                  <dt>Shared request-state package</dt>
                  <dd>
                    {demoReleaseInformation.sharedUtilsPackage.name}:{" "}
                    {demoReleaseInformation.sharedUtilsPackage.version}
                  </dd>
                </div>
                {demoReleaseInformation.serviceModules.map((module) => (
                  <div key={module.name}>
                    <dt>{module.name} module</dt>
                    <dd>{module.version}</dd>
                  </div>
                ))}
              </dl>
              <p className="token-demo__release-note">
                This is one local Vite workspace build. Shared packages and
                service modules are not independently published or deployed;
                these labels explicitly report that no standalone package
                versions are assigned. All service content and actions use
                synthetic examples only.
              </p>
            </div>
          </ContentRegion>
          <ContentRegion
            id="available-services"
            labelledBy="available-services-heading"
          >
            <Heading id="available-services-heading" level={2}>
              Available services
            </Heading>
            <div className="service-list">
              <ServiceModuleBoundary>
                <ResidentSupportModule headingLevel={3} />
              </ServiceModuleBoundary>
              <ServiceModuleBoundary
                unavailableMessage="The permits appointment demonstration cannot be displayed. No appointment details are available here. You can continue to other available services."
                unavailableTitle="Permits are temporarily unavailable"
              >
                <PermitsModule headingLevel={3} />
              </ServiceModuleBoundary>
              <ServiceModuleBoundary
                unavailableMessage="The community services example cannot be shown. No facility access request is available here. You can continue to other available services."
                unavailableTitle="Community services are temporarily unavailable"
              >
                <CommunityServicesModule headingLevel={3} />
              </ServiceModuleBoundary>
            </div>
          </ContentRegion>
        </div>
      </MainContent>
    </PageLayout>
  );
}
