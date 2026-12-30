import { CalendarSync, FileCheck2, IdCard, SlidersHorizontal, UserRoundPlus, UsersRound } from "lucide-react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { HeroLabel } from "~/site/blocks/HeroLabel";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { Reveal } from "~/site/blocks/Reveal";
import { Section, type SectionBlock } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { sitePageMeta } from "~/site/seo";
import { AnswerStory } from "./workers/AnswerStory";
import { SeenBy } from "./workers/SeenBy";
import { AgreementWindow, AnswerPane, LeaveWindow } from "./workers/windows";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("forWorkers");
}

/** The blocks of the page in their order, so the test can check them against the rules of E. */
export const workersBlocks: SectionBlock[] = [
  "intro-split",
  { layout: "head", line: true },
  // Een vraag beantwoorden is a scroll story (AnswerStory), a section of its own with a line above it.
  { layout: "two", line: true },
  { layout: "two", line: true, flip: true },
  { layout: "roles", line: true },
  { layout: "head", line: true },
  "end",
];

const own = [
  { key: "calendar", icon: CalendarSync },
  { key: "passport", icon: IdCard },
  { key: "terms", icon: SlidersHorizontal },
  { key: "same", icon: FileCheck2 },
] as const;

const via = [
  { key: "two", icon: UsersRound },
  { key: "own", icon: UserRoundPlus },
] as const;

// A12 Voor zzp'ers in E (O.25): what the zzp'er decides himself, in the world of Sven and the question of Podium
// Oost (proef/sven). Written for someone who distrusts it, so what a client sees comes first (A12 8). Then the
// answer per shift that follows the scroll, the vaste afspraak, afmelden with someone put forward, what stays his
// own, and a block for who works through a supplier or is in service. Nothing that is not built (ARCHITECTUUR
// 3.148): no Google or Outlook, and no promise about a job before the dossier is done. Not a word about a paid
// version for workers: there is none.
export default function WorkersPage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  return (
    <SiteFrame page="workers">
      <Section
        layout="intro-split"
        title={text("site.workers.title")}
        lead={text("site.workers.lead")}
        badge={<HeroLabel data-free="">{text("site.workers.free")}</HeroLabel>}
        actions={<PrimaryCta size="lg" placement="workers-hero" />}
        media={<AnswerPane p={0} />}
      />

      <Section layout="head" line title={text("site.workers.seen.title")} lead={text("site.workers.seen.lead")}>
        <SeenBy />
      </Section>

      <AnswerStory />

      <Section layout="two" line title={text("site.workers.once.title")} lead={text("site.workers.once.body")} media={<AgreementWindow />} />

      <Section layout="two" line flip title={text("site.workers.leave.title")} lead={text("site.workers.leave.body")} media={<LeaveWindow />} />

      <Section layout="roles" line title={text("site.workers.own.title")} lead={text("site.workers.own.lead")}>
        {own.map(({ key, icon: Icon }, index) => (
          <article
            key={key}
            data-own={key}
            className="border-b border-border-subtle py-6 sm:pr-6 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0"
          >
            <Reveal delay={index * 90}>
              <Icon aria-hidden="true" size={22} strokeWidth={1.6} className="mb-2 text-interactive" />
              <h3 className="m-0 mb-1.5 text-[18px] font-semibold">{text(`site.workers.own.${key}.title`)}</h3>
              <p className="m-0 max-w-[40ch] text-[15px] leading-[1.55] text-text-secondary">{text(`site.workers.own.${key}.body`)}</p>
            </Reveal>
          </article>
        ))}
      </Section>

      <Section layout="head" line title={text("site.workers.via.title")} lead={text("site.workers.via.lead")}>
        <div data-via="" className="grid gap-x-10 gap-y-6 min-[861px]:grid-cols-2">
          {via.map(({ key, icon: Icon }, index) => (
            <Reveal key={key} delay={index * 90}>
              <article data-via-part={key} className="flex gap-4">
                <Icon aria-hidden="true" size={22} strokeWidth={1.6} className="mt-0.5 flex-none text-interactive" />
                <div>
                  <h3 className="m-0 mb-1.5 text-[18px] font-semibold">{text(`site.workers.via.${key}.title`)}</h3>
                  <p className="m-0 max-w-[44ch] text-[15px] leading-[1.55] text-text-secondary">{text(`site.workers.via.${key}.body`)}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p data-hire="" className="m-0 mt-10 border-t border-border-subtle pt-6 text-[16px] leading-[1.6]">
          <b className="font-semibold">{text("site.workers.hire")}</b>{" "}
          <Link to={href("ownCrew")} className="font-semibold text-interactive underline-offset-4 hover:underline">
            {text("site.workers.hire.link")}
          </Link>
        </p>
      </Section>

      <PilotEnd
        placement="workers-end"
        title={text(pilot ? "site.workers.end.title" : "site.workers.end.open.title")}
        body={text(pilot ? "site.workers.end.body" : "site.workers.end.open.body")}
      />
    </SiteFrame>
  );
}
