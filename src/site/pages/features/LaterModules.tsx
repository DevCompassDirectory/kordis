import { useText } from "~/core/i18n/useText";
import { Disclosure, cx } from "~/core/ui";
import { h3 } from "~/site/blocks/heading";
import { Reveal } from "~/site/blocks/Reveal";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { type SiteModule, functionTitleKey, moduleBodyKey, moduleTitleKey, siteModules } from "~/site/modules";

// The modules that come later, drawn quieter than what is there (A02 8): a dashed card, a muted
// icon, the stage, and the names of their functions as small labels. No example, no picture, no
// link, no date and no price. On a phone the functions fold in behind Toon de functies (A02 5).

function FunctionNames({ module }: { module: SiteModule }) {
  const text = useText();
  return (
    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {module.functions.map((name) => (
        <li key={name} className="rounded-full border border-dashed border-border-default px-2.5 py-1 text-[12px] leading-4 text-text-secondary">
          {text(functionTitleKey(module.key, name))}
        </li>
      ))}
    </ul>
  );
}

export function LaterModules() {
  const text = useText();
  const later = siteModules.filter((module) => module.stage === "later");
  return (
    <>
      {later.map((module, index) => {
        const Icon = module.icon;
        return (
          <Reveal key={module.key} delay={(index % 3) * 90} className="h-full">
            <article
              id={module.anchor}
              data-module={module.key}
              data-stage={module.stage}
              className="h-full scroll-mt-36 rounded-[14px] border border-dashed border-border-default p-[22px]"
            >
              <div className="flex items-center justify-between gap-3">
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-[10px] border border-dashed border-border-strong text-text-muted">
                  <Icon size={20} strokeWidth={1.5} />
                </span>
                <RoadmapStageBadge stage={module.stage} />
              </div>
              <h3 className={cx(h3, "mt-4 text-text-secondary")}>{text(moduleTitleKey(module.key))}</h3>
              <p className="m-0 mt-2 mb-4 text-[14px] leading-[1.55] text-text-secondary">{text(moduleBodyKey(module.key))}</p>
              <div className="sm:hidden">
                <Disclosure summary={text("site.features.show")}>
                  <FunctionNames module={module} />
                </Disclosure>
              </div>
              <div className="hidden sm:block">
                <FunctionNames module={module} />
              </div>
            </article>
          </Reveal>
        );
      })}
    </>
  );
}
