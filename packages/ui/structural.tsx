import type { ReactNode } from "react";
import type { CSSProperties } from "react";
import {
  civicNestFocusRingTokens,
  civicNestSemanticTokenTaxonomy,
} from "@civicnest/design-tokens";

type PageLayoutStyle = CSSProperties & {
  [key: `--cn-${string}`]: string;
};

export interface PageLayoutProps {
  children: ReactNode;
}

export function PageLayout({ children }: PageLayoutProps) {
  const style: PageLayoutStyle = {
    "--cn-responsive-page-gutter-compact":
      civicNestSemanticTokenTaxonomy.responsive.gutter.pageCompact,
    "--cn-responsive-page-gutter-wide":
      civicNestSemanticTokenTaxonomy.responsive.gutter.pageWide,
    "--cn-responsive-content-max":
      civicNestSemanticTokenTaxonomy.responsive.sizing.contentMaxWidth,
    "--cn-focus-ring-color": civicNestFocusRingTokens.colorOnLightSurface,
    "--cn-focus-ring-width": civicNestSemanticTokenTaxonomy.focus.ring.width,
    "--cn-focus-ring-offset": civicNestSemanticTokenTaxonomy.focus.ring.offset,
  };

  return (
    <div className="page-layout" style={style}>
      {children}
    </div>
  );
}

export interface SkipNavigationProps {
  targetId: string;
  children: ReactNode;
}

export function SkipNavigation({ targetId, children }: SkipNavigationProps) {
  return (
    <a
      className="skip-navigation"
      href={`#${targetId}`}
      onClick={() => document.getElementById(targetId)?.focus()}
    >
      {children}
    </a>
  );
}

export interface MainContentProps {
  id: string;
  children: ReactNode;
}

export function MainContent({ id, children }: MainContentProps) {
  return (
    <main className="main-content" id={id} tabIndex={-1}>
      {children}
    </main>
  );
}

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadingProps {
  level: HeadingLevel;
  id?: string;
  children: ReactNode;
}

export function Heading({ level, id, children }: HeadingProps) {
  switch (level) {
    case 1:
      return <h1 id={id}>{children}</h1>;
    case 2:
      return <h2 id={id}>{children}</h2>;
    case 3:
      return <h3 id={id}>{children}</h3>;
    case 4:
      return <h4 id={id}>{children}</h4>;
    case 5:
      return <h5 id={id}>{children}</h5>;
    case 6:
      return <h6 id={id}>{children}</h6>;
  }
}

export interface ContentRegionProps {
  id?: string;
  labelledBy?: string;
  children: ReactNode;
}

export interface ResponsiveFormGridProps {
  children: ReactNode;
}

export function ResponsiveFormGrid({ children }: ResponsiveFormGridProps) {
  return <div className="cn-responsive-form-grid">{children}</div>;
}

export function ContentRegion({
  id,
  labelledBy,
  children,
}: ContentRegionProps) {
  return (
    <section aria-labelledby={labelledBy} className="content-region" id={id}>
      {children}
    </section>
  );
}

export interface SiteNavigationItem {
  href: string;
  label: string;
  current?: boolean;
}

export interface SiteNavigationProps {
  label: string;
  items: readonly SiteNavigationItem[];
}

export function SiteNavigation({ label, items }: SiteNavigationProps) {
  return (
    <nav aria-label={label} className="site-navigation">
      <ul>
        {items.map((item, index) => (
          <li key={`${item.href}-${index}`}>
            <a
              aria-current={item.current ? "page" : undefined}
              href={item.href}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
