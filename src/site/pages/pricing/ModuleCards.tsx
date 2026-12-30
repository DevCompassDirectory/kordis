import { ArrowRight } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { moduleBodyKey, moduleTitleKey, siteModules } from "~/site/modules";

/**
 * The modules besides the core (A08 5) in E: rows with lines in two columns, as the roles of Home, each with
 * its icon, its stage, one line and what it costs a month. Planning is part of the core since 24-12, so it is
 * not here. A row goes to the module on Functies.
 */
export function ModuleCards({ modulePrice }: { modulePrice: string }) {
  const text = useText();
  return (
    <ul data-pricing-modules="" className="m-0 grid list-none border-t border-border-subtle p-0 md:grid-cols-2 md:gap-x-12">
      {siteModules
        .filter((module) => !module.inCore)
        .map((module) => (
          <li key={module.key} data-module={module.key} className="border-b border-border-subtle">
            <a href={`${href("features")}#${module.anchor}`} className={cx("group flex items-start gap-4 py-5 text-text-primary no-underline", focusRing)}>
              <span aria-hidden="true" className="grid size-9 flex-none place-items-center rounded-[9px] bg-interactive-subtle text-interactive">
                <module.icon size={18} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-[16px] leading-6 font-semibold">{text(moduleTitleKey(module.key))}</span>
                  <RoadmapStageBadge stage={module.stage} />
                </span>
                <span className="mt-1 block text-[14.5px] leading-[1.5] text-text-secondary">{text(moduleBodyKey(module.key))}</span>
                <span className="mt-2 flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap tabular-nums">
                  {text("site.pricing.modules.price", { price: modulePrice })}
                  <ArrowRight aria-hidden="true" size={15} className="text-interactive transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </span>
            </a>
          </li>
        ))}
    </ul>
  );
}
