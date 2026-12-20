import { useText } from "~/core/i18n/useText";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { FeatureParts } from "~/site/blocks/FeatureParts";
import { AppExample } from "~/site/examples/AppExample";
import { CoreSketch } from "~/site/examples/CoreSketch";
import { OnceDiagram } from "~/site/examples/OnceDiagram";
import { functionIcons, siteModules } from "~/site/modules";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { coreParts, partBodyKey, partTitleKey } from "./core/parts";
import { sitePageMeta } from "~/site/seo";

const core = siteModules.find((module) => module.key === "core")!;

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("featuresPeople");
}

// A3 Mensen en dossiers: how a job runs in Kordis, at full length (A03). The opening, then how it
// hangs together (built as Waarom het aansluit on Planning, so both pages open the same way), the twelve
// parts in the order the work runs with a table of contents beside them, then the limit and the
// closing with the primary action.
export default function CorePage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  return (
    <SiteFrame page="core">
      <Section
        layout="hero"
        title={text("site.core.title")}
        badge={<RoadmapStageBadge stage={core.stage} size="hero" />}
        lead={text("site.core.lead")}
        actions={<PrimaryCta size="lg" placement="core-hero" />}
        media={<AppExample name="outcomes" />}
      />

      <Section layout="spotlight" title={text("site.core.once.title")} lead={text("site.core.once.body")} media={<OnceDiagram />} />

      <FeatureParts
        parts={coreParts.map((part) => ({
          anchor: part.anchor,
          name: part.key,
          icon: functionIcons[`core.${part.key}`],
          title: text(partTitleKey(part.key)),
          text: text(partBodyKey(part.key)),
          visual: "example" in part.visual ? <AppExample name={part.visual.example} /> : <CoreSketch name={part.visual.sketch} />,
        }))}
      />

      <Section layout="quiet" title={text("site.features.limit.title")} lead={text("site.features.limit.body")} />

      <Section
        layout="band"
        title={text("site.end.title")}
        lead={pilot ? text("site.end.body") : undefined}
        actions={<PrimaryCta size="lg" placement="core-end" />}
      />
    </SiteFrame>
  );
}
