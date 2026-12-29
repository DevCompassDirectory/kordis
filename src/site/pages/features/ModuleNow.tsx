import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { body } from "~/site/blocks/heading";
import { Reveal } from "~/site/blocks/Reveal";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { type SiteModule, functionTitleKey, moduleBodyKey, moduleTitleKey } from "~/site/modules";

export interface ModuleNowProps {
  module: SiteModule;
  /** Its place: which side the window is on. */
  index: number;
  /** Where a function of the module lands on the page of the module. */
  functionHref: (name: string) => string | undefined;
  visual: ReactNode;
}

/**
 * A module that is there, on Functies (A2): its stage, its name and line, what is in it as links to the
 * anchors on its own page, Lees meer, and a window from the app. Text and window switch sides.
 */
export function ModuleNow({ module, index, functionHref, visual }: ModuleNowProps) {
  const text = useText();
  const Icon = module.icon;
  const flip = index % 2 === 1;
  return (
    <article id={module.anchor} data-module={module.key} data-stage={module.stage} className="scroll-mt-24 border-t border-border-subtle py-14 first:border-t-0 first:pt-4 last:pb-4 md:py-20 md:last:pb-4">
      <Reveal>
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
          <div className={cx("min-w-0", flip && "md:order-2")}>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span aria-hidden="true" className="grid size-10 flex-none place-items-center rounded-[10px] bg-interactive-subtle text-interactive">
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <RoadmapStageBadge stage={module.stage} />
            </div>
            <h3 className="m-0 text-[clamp(26px,2.8vw,34px)] leading-[1.12] font-[650] tracking-[-0.02em] text-balance">{text(moduleTitleKey(module.key))}</h3>
            <p className={cx(body, "mt-3 max-w-[46ch] text-[16.5px]")}>{text(moduleBodyKey(module.key))}</p>
            <p className="m-0 mt-7 text-[13.5px] font-semibold text-text-muted">{text("site.features.functions")}</p>
            <ul className="m-0 mt-2 grid list-none gap-x-6 p-0 sm:grid-cols-2">
              {module.functions.map((name) => {
                const target = functionHref(name);
                const label = text(functionTitleKey(module.key, name));
                return (
                  <li key={name} data-function="" className="border-b border-border-subtle">
                    {target ? (
                      <a href={target} className={cx("block py-2.5 text-[15px] text-text-secondary no-underline hover:text-interactive", focusRing)}>
                        {label}
                      </a>
                    ) : (
                      <span className="block py-2.5 text-[15px] text-text-secondary">{label}</span>
                    )}
                  </li>
                );
              })}
            </ul>
            {module.page && (
              <Link
                to={module.page}
                data-more=""
                className={cx("mt-7 inline-flex items-center gap-1.5 text-[15.5px] font-semibold text-interactive no-underline hover:gap-2.5", focusRing)}
              >
                {text("site.features.more")}
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            )}
          </div>
          <div className="min-w-0">{visual}</div>
        </div>
      </Reveal>
    </article>
  );
}
