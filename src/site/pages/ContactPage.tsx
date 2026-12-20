import { Clock, LayoutGrid, type LucideIcon, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { QuestionForm } from "./contact/QuestionForm";
import { sitePageMeta } from "~/site/seo";

function Way({ icon: Icon, title, body, link }: { icon: LucideIcon; title: string; body: string; link?: ReactNode }) {
  return (
    <li className="flex items-start gap-4 rounded-lg border border-border-subtle bg-surface/70 p-4">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-interactive-subtle text-interactive">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="m-0 text-[15px] leading-6 font-semibold">{title}</p>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{body}</p>
        {link && <p className="m-0 mt-1.5 text-[14px] leading-[22px] font-medium">{link}</p>}
      </div>
    </li>
  );
}

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("contact");
}

// A10 Contact: a question for us, during the pilot and after it. Left what you can expect and where
// else to go, right the form. On a phone the form comes after the text. The sign-up for the pilot
// has a page of its own (A10a); after the pilot the line about it goes.
export default function ContactPage() {
  const text = useText();
  const term = text("site.contact.term");
  const pilot = siteMode === "pilot";

  return (
    <SiteFrame page="contact">
      <Section layout="hero" mediaLast title={text("site.contact.title")} lead={text("site.contact.lead", { term })} media={<QuestionForm />}>
        <h2 className="sr-only">{text("site.contact.ways.title")}</h2>
        <ul data-contact-ways="" className="m-0 mt-9 flex max-w-[33em] list-none flex-col gap-3 p-0">
          <Way icon={Clock} title={text("site.contact.ways.term.title", { term })} body={text("site.contact.ways.term.body")} />
          {pilot && (
            <Way
              icon={Sparkles}
              title={text("site.contact.ways.pilot.title")}
              body={text("site.contact.ways.pilot.body")}
              link={<Link to={href("pilot")}>{text("site.contact.ways.pilot.link")}</Link>}
            />
          )}
          <Way
            icon={LayoutGrid}
            title={text("site.contact.ways.look.title")}
            body={text("site.contact.ways.look.body")}
            link={<Link to={href("features")}>{text("site.contact.ways.look.link")}</Link>}
          />
        </ul>
      </Section>
    </SiteFrame>
  );
}
