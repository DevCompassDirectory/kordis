import { ArrowRight } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { moduleBodyKey, moduleTitleKey, siteModules } from "~/site/modules";

/**
 * The modules besides the core (A08 5): each with its icon, its stage, one line, and what it costs a
 * month. Planning is part of the core since 24-12, so it has no card. A card goes to the block of
 * its module on Functies.
 */
export function ModuleCards({ modulePrice }: { modulePrice: string }) {
  const text = useText();
  return (
    <ul
      data-pricing-modules=""
      className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 sm:auto-rows-fr lg:grid-cols-4"
    >
      {siteModules
        .filter((module) => !module.inCore)
        .map((module) => (
          <li key={module.key} data-module={module.key}>
            <a
              href={`${href("features")}#${module.anchor}`}
              className={cx(
                "group flex h-full flex-col gap-3 rounded-xl border border-border-subtle bg-surface-raised p-5 text-text-primary no-underline hover:border-interactive",
                focusRing,
              )}
            >
              <span className="flex items-center justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 place-items-center rounded-[9px] bg-interactive-subtle text-interactive"
                >
                  <module.icon size={18} strokeWidth={1.75} />
                </span>
                <RoadmapStageBadge stage={module.stage} />
              </span>
              <span className="text-[16px] leading-6 font-[650]">
                {text(moduleTitleKey(module.key))}
              </span>
              <span className="flex-1 text-[14px] leading-[21px] text-text-secondary">
                {text(moduleBodyKey(module.key))}
              </span>
              <span className="flex items-center justify-between border-t border-border-subtle pt-3 text-[14px] font-semibold tabular-nums">
                {text("site.pricing.modules.price", { price: modulePrice })}
                <ArrowRight
                  aria-hidden="true"
                  size={16}
                  className="text-interactive transition-transform group-hover:translate-x-1"
                />
              </span>
            </a>
          </li>
        ))}
    </ul>
  );
}
