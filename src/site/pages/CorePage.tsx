import { useText } from "~/core/i18n/useText";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { CorePart } from "./core/CorePart";
import { CoreToc } from "./core/CoreToc";
import { coreParts } from "./core/parts";

// A3 Mensen en dossiers: how a job runs in Kordis, at full length (A03). The opening, then the twelve
// parts in the order the work runs with a table of contents beside them, then the limit and the
// closing with the primary action.
export default function CorePage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  return (
    <SiteFrame page="core">
      <Section layout="hero" title={text("site.core.title")} lead={text("site.core.lead")} actions={<PrimaryCta size="lg" placement="core-hero" />} />

      <div className="mx-auto grid max-w-[1240px] gap-14 px-6 pt-6 pb-10 lg:grid-cols-[200px_1fr]">
        <CoreToc />
        <div className="min-w-0">
          {coreParts.map((part, index) => (
            <CorePart key={part.key} part={part} index={index} />
          ))}
        </div>
      </div>

      <Section layout="quiet" title={text("site.features.limit.title")} lead={text("site.features.limit.body")} />

      <Section layout="band" title={text("site.end.title")} lead={pilot ? text("site.end.body") : undefined} actions={<PrimaryCta size="lg" placement="core-end" />} />
    </SiteFrame>
  );
}
