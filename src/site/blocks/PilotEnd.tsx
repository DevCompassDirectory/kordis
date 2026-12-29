import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { siteMode } from "~/site/config";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { Section } from "./Section";

export interface PilotEndProps {
  /** Where on the site it stands, for the own count of clicks (B.36), such as companies-end. */
  placement: string;
  /** A page with its own closing, such as Voor zzp'ers or Planning. Without it: Doe mee aan de pilot. */
  title?: string;
  /** The line under the title. Without it the line about the pilot stands there, during the pilot only. */
  body?: string;
  /** Something under the buttons, such as the link to the newsletter on Planning. */
  children?: ReactNode;
  /** An anchor, such as pilot on Home. */
  id?: string;
  /** Under the closing with a line above it, such as Gebouwd vanuit de praktijk on Home. */
  below?: ReactNode;
}

/**
 * The closing of a page in E (B.12, a-end): a calm block in the middle with a large title, a line,
 * the primary action and Inloggen with a border. After the pilot no word about the pilot is left.
 */
export function PilotEnd({ placement, title, body, children, id, below }: PilotEndProps) {
  const text = useText();
  const pilot = siteMode === "pilot";
  const lead = body ?? (pilot ? text("site.end.body") : undefined);
  return (
    <Section
      layout="end"
      id={id}
      line
      below={below}
      title={title ?? text(pilot ? "site.end.title" : "site.end.title.open")}
      lead={lead}
      actions={
        <>
          <PrimaryCta size="lg" placement={placement} />
          <Button size="lg" variant="secondary" href={href("login")}>
            {text("site.nav.login")}
          </Button>
        </>
      }
    >
      {children && <div className="mt-6 flex justify-center">{children}</div>}
    </Section>
  );
}
