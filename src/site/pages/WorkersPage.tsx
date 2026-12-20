import { CalendarSearch, FileSignature, FileText, HandCoins, Info, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { FeatureParts } from "~/site/blocks/FeatureParts";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { AppExample } from "~/site/examples/AppExample";
import { ShareSketch } from "~/site/examples/AudienceSketches";
import { CoreSketch } from "~/site/examples/CoreSketch";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { sitePageMeta } from "~/site/seo";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("forWorkers");
}

// A12 Voor zzp'ers: Kordis is for the worker too, it costs nothing, and he stays in charge of his
// data and his terms. Written for someone who distrusts it: what a client sees comes first (A12 8).
// Built as the other pages per audience. Not a word about a paid version for workers: there is none.
export default function WorkersPage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  return (
    <SiteFrame page="workers">
      <Section
        layout="hero"
        title={text("site.workers.title")}
        badge={
          <span
            data-free=""
            className="inline-flex items-center rounded-full bg-interactive-subtle px-4 py-2 text-[18px] leading-6 font-[650] text-interactive"
          >
            {text("site.workers.free")}
          </span>
        }
        lead={text("site.workers.lead")}
        actions={<PrimaryCta size="lg" placement="workers-hero" />}
        media={<AppExample name="passport" />}
      />

      <FeatureParts
        toc={false}
        parts={[
          {
            anchor: "paspoort",
            name: "passport",
            icon: ShieldCheck,
            title: text("site.workers.passport.title"),
            text: text("site.workers.passport.body"),
            visual: <ShareSketch />,
          },
          {
            anchor: "voorwaarden",
            name: "terms",
            icon: HandCoins,
            title: text("site.workers.terms.title"),
            text: text("site.workers.terms.body"),
            visual: <AppExample name="terms" />,
          },
          {
            anchor: "tekenen",
            name: "signing",
            icon: FileSignature,
            title: text("site.workers.once.title"),
            text: text("site.workers.once.body"),
            visual: <CoreSketch name="signing" />,
          },
          {
            anchor: "klussen",
            name: "inquiry",
            icon: CalendarSearch,
            title: text("site.workers.choose.title"),
            text: text("site.workers.choose.body"),
            visual: <CoreSketch name="inquiry" />,
          },
          {
            anchor: "dossier",
            name: "same",
            icon: FileText,
            title: text("site.workers.same.title"),
            text: text("site.workers.same.body"),
            visual: <AppExample name="outcomes" />,
          },
          {
            anchor: "waarom",
            name: "why",
            icon: Info,
            title: text("site.workers.why.title"),
            text: text("site.workers.why.body"),
            visual: <AppExample name="required" />,
          },
        ]}
      />

      <Section layout="quiet" title={text("site.workers.crew")} lead={<Link to={href("ownCrew")}>{text("site.workers.crew.link")}</Link>} />

      <Section
        layout="band"
        title={text(pilot ? "site.workers.end.title" : "site.workers.end.open.title")}
        lead={text(pilot ? "site.workers.end.body" : "site.workers.end.open.body")}
        actions={<PrimaryCta size="lg" placement="workers-end" />}
      />
    </SiteFrame>
  );
}
