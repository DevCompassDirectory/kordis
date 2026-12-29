import { useLocation } from "react-router";
import { href } from "~/core/routing/paths";
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { trackCta } from "~/site/analytics";
import { type SiteMode, siteMode } from "~/site/config";

export interface PrimaryCtaProps {
  size?: "md" | "lg";
  /** Where on the site it stands, for the own count of clicks (ARCHITECTUUR 3.31). Not visible. */
  placement: string;
  /** On a filled surface: white, with text in the dark brand colour (DESIGN-SITE 8). */
  tone?: "default" | "on-brand";
}

/** Where the primary action goes, and what it says, in each mode. */
export function primaryAction(mode: SiteMode) {
  return mode === "pilot"
    ? { key: "site.cta.pilot" as const, to: href("pilot") }
    : { key: "site.cta.open" as const, to: href("register") };
}

/**
 * The primary action of the site (COMPONENTS 7.1). It has no text and no address as a prop: the
 * setting in site/config.ts decides, so no page can make its own version.
 */
export function PrimaryCta({
  size = "md",
  placement,
  tone = "default",
}: PrimaryCtaProps) {
  const text = useText();
  const action = primaryAction(siteMode);
  const { pathname } = useLocation();
  return (
    <span
      data-cta={placement}
      className="contents"
      onClick={() => trackCta(pathname, placement)}
    >
      <Button
        variant={tone === "on-brand" ? "secondary" : "primary"}
        size={size}
        href={action.to}
      >
        {text(action.key)}
      </Button>
    </span>
  );
}
