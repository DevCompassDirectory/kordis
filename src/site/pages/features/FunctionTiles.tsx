import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import {
  type FeatureAnchor,
  featureAnchors,
  featureHref,
} from "~/site/anchors";
import { type PlanningAnchor, planningAnchors, planningHref } from "~/site/planningAnchors";
import { h3 } from "~/site/blocks/heading";
import { Reveal } from "~/site/blocks/Reveal";
import {
  type SiteModule,
  functionBodyKey,
  functionIcons,
  functionTitleKey,
} from "~/site/modules";

/**
 * The functions of a module that is there or the next step, as tiles with an icon. They appear one
 * after the other while scrolling. `compact` is a quieter list for the next step. A function of
 * Mensen en dossiers is a link to its part on that page.
 */
/** Where a function's tile goes: its part on Mensen en dossiers or on Planning, if it has one. */
function tileHref(module: string, part: string): string | null {
  if (module === "core" && part in featureAnchors)
    return featureHref(part as FeatureAnchor);
  if (module === "planning" && part in planningAnchors)
    return planningHref(part as PlanningAnchor);
  return null;
}

function TileLink({
  to,
  children,
}: {
  to: string | null;
  children: ReactNode;
}) {
  if (!to) return <>{children}</>;
  return (
    <Link
      to={to}
      className={cx(
        "block h-full rounded-[14px] text-inherit no-underline",
        focusRing,
      )}
    >
      {children}
    </Link>
  );
}

export function FunctionTiles({
  module,
  compact = false,
}: {
  module: SiteModule;
  compact?: boolean;
}) {
  const text = useText();
  return (
    <ul
      className={cx(
        "m-0 grid list-none p-0",
        compact
          ? "gap-x-8 gap-y-5 sm:grid-cols-2"
          : "auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3",
      )}
    >
      {module.functions.map((name, index) => {
        const Icon = functionIcons[`${module.key}.${name}`];
        const wrap = (tile: ReactNode) => (
          <TileLink to={tileHref(module.key, name)}>{tile}</TileLink>
        );
        return (
          <li key={name} data-function={name}>
            <Reveal delay={(index % 3) * 90} className="h-full">
              {wrap(
                <div
                  className={cx(
                    "flex h-full gap-4",
                    !compact &&
                      "rounded-[14px] border border-border-subtle bg-surface-raised p-5 transition-[border-color,translate] duration-150 hover:-translate-y-0.5 hover:border-interactive motion-reduce:hover:translate-y-0",
                  )}
                >
                  {Icon && (
                    <span
                      aria-hidden="true"
                      className="grid size-10 flex-none place-items-center rounded-[10px] bg-interactive-subtle text-interactive"
                    >
                      <Icon size={20} strokeWidth={1.75} />
                    </span>
                  )}
                  <div className="min-w-0">
                    <h4 className={cx(h3, "text-[16px]")}>
                      {text(functionTitleKey(module.key, name))}
                    </h4>
                    <p className="m-0 mt-1.5 text-[14px] leading-[1.55] text-text-secondary">
                      {text(functionBodyKey(module.key, name))}
                    </p>
                  </div>
                </div>,
              )}
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
