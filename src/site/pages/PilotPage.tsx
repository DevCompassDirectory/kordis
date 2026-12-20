import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Section } from "~/site/blocks/Section";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { PilotForm } from "./contact/PilotForm";
import { sitePageMeta } from "~/site/seo";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("pilot");
}

// A10a Aanmelden voor de pilot: where every primary action of the site leads during the pilot. Built
// as Contact: the opening with the form on the right, and on the left what you can expect and the
// way to Contact for a question. On a phone the form comes after the text. After the pilot the
// primary action goes to registering, and this address leads to Contact (A10a 5).
export default function PilotPage() {
  const text = useText();
  const term = text("site.contact.term");

  return (
    <SiteFrame page="pilot">
      <Section layout="hero" mediaLast title={text("site.pilot.title")} lead={text("site.pilot.lead", { term })} media={<PilotForm />}>
        <h2 className="mt-9 text-[17px] leading-[26px] font-semibold">{text("site.pilot.expect.title")}</h2>
        <ol data-pilot-expect="" className="m-0 mt-4 flex max-w-[33em] list-none flex-col gap-3 p-0">
          {(["site.pilot.expect.1", "site.pilot.expect.2", "site.pilot.expect.3"] as const).map((key, index) => (
            <li key={key} className="flex items-center gap-4 rounded-lg border border-border-subtle bg-surface/70 p-4">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-interactive-subtle text-[15px] font-semibold text-interactive">
                {index + 1}
              </span>
              <span className="text-[15px] leading-6">{text(key)}</span>
            </li>
          ))}
        </ol>
        <p data-pilot-question="" className="mt-6 text-[15px] leading-6 text-text-secondary">
          {text("site.pilot.question")} <Link to={href("contact")}>{text("site.pilot.question.link")}</Link>
        </p>
      </Section>
    </SiteFrame>
  );
}
