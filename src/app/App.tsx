import type { CSSProperties } from "react";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";
import { CommunityServicesModule } from "@civicnest/community-services";
import { PermitsModule } from "@civicnest/permits";
import { ResidentSupportModule } from "@civicnest/resident-support";
import { demoReleaseInformation } from "./demo-release";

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
    "--cn-responsive-page-gutter-compact":
      civicNestSemanticTokenTaxonomy.responsive.gutter.pageCompact,
    "--cn-responsive-page-gutter-wide":
      civicNestSemanticTokenTaxonomy.responsive.gutter.pageWide,
    "--cn-responsive-card-minimum":
      civicNestSemanticTokenTaxonomy.responsive.sizing.cardMinimum,
    "--cn-responsive-content-max":
      civicNestSemanticTokenTaxonomy.responsive.sizing.contentMaxWidth,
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
    <main className="welcome" style={responsiveStyle}>
      <p className="welcome__eyebrow">A stronger community starts here</p>
      <h1>Welcome to {appName}</h1>
      <p className="welcome__description">
        Your home for discovering and connecting with local services.
      </p>
      <p className="welcome__note">
        Synthetic demonstration only. Actions update local sample states; no
        service requests are sent.
      </p>
      <section
        className="token-demo"
        aria-labelledby="token-demo-heading"
        style={tokenDemoStyle}
      >
        <h2 id="token-demo-heading">Shared token and release reference</h2>
        <p>
          Compare the sample swatches with the service cards below. Use Tab to
          inspect visible keyboard focus; press Enter to exercise sample
          loading, retry, and validation states. Resize the viewport to compare
          the responsive card layout.
        </p>
        <ul className="token-demo__swatches" aria-label="Shared token samples">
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
            <dt>Shared token package</dt>
            <dd>
              {demoReleaseInformation.sharedTokenPackage.name}:{" "}
              {demoReleaseInformation.sharedTokenPackage.version}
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
          This is one local Vite workspace build. Shared packages and service
          modules are not independently published or deployed; these labels
          explicitly report that no standalone package versions are assigned.
          All service content and actions use synthetic examples only.
        </p>
      </section>
      <section className="service-list" aria-label="Available services">
        <ResidentSupportModule />
        <PermitsModule />
        <CommunityServicesModule />
      </section>
    </main>
  );
}
