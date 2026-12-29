import { type CSSProperties, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { useSeq } from "~/site/blocks/play";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { moduleTitleKey, siteModules } from "~/site/modules";

/**
 * The opening of Functies (A2): all eight modules on one board. What is there comes in first and fills,
 * what comes later stays quiet and dashed, so nobody takes it for something to use today. With less motion
 * it stands filled.
 */
export function ModuleMap() {
  const text = useText();
  const ref = useRef<HTMLUListElement>(null);
  const seq = useSeq(ref);
  return (
    <figure role="img" aria-label={text("site.features.map.label")} data-module-map="" className="m-0 rounded-[16px] bg-surface-sunken p-3 sm:p-4">
      <ul ref={ref} data-seq={seq} className="m-0 grid list-none grid-cols-2 gap-2 p-0">
        {siteModules.map((module, index) => {
          const Icon = module.icon;
          const there = module.stage === "available";
          // Volgende stap: solid and with its label, between what is there and what comes later.
          const next = module.stage === "next";
          return (
            <li
              key={module.key}
              data-map-module={module.key}
              style={{ "--i": index } as CSSProperties}
              className={cx(
                "flex min-w-0 items-center gap-2.5 rounded-[12px] px-2.5 py-2.5 sm:gap-3 sm:px-3 sm:py-3",
                there
                  ? "col-span-2 bg-surface shadow-window"
                  : next
                    ? "border border-interactive/50 bg-surface text-text-secondary"
                    : "border border-dashed border-border-default text-text-muted",
              )}
            >
              <span
                aria-hidden="true"
                className={cx(
                  "grid size-8 flex-none place-items-center rounded-[9px] sm:size-9",
                  there || next ? "bg-interactive-subtle text-interactive" : "bg-surface text-text-muted max-[400px]:hidden",
                )}
              >
                <Icon size={18} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <b className={cx("block", there ? "truncate font-semibold text-text-primary" : "text-[14.5px] leading-[1.25] font-medium sm:text-[15px]", next && "font-semibold")}>{text(moduleTitleKey(module.key))}</b>
                {next && <span className="mt-1.5 block"><RoadmapStageBadge stage={module.stage} /></span>}
                {there && (
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-sunken">
                    <span data-fill="" className="block h-full w-full rounded-full bg-interactive" style={{ "--i": index } as CSSProperties} />
                  </span>
                )}
              </span>
              {there && (
                <span className="flex-none max-[420px]:hidden">
                  <RoadmapStageBadge stage={module.stage} />
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
