import { ArrowRight, LayoutGrid, type LucideIcon } from "lucide-react";
import type { TextKey } from "~/core/i18n/resources";
import { useId, useRef, useState } from "react";
import { NavLink as RouterLink, useLocation } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { type FeatureAnchor, featureHref } from "~/site/anchors";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import {
  type SiteModule,
  functionIcons,
  functionTitleKey,
  moduleTitleKey,
  siteModules,
} from "~/site/modules";
import { type PlanningAnchor, planningHref } from "~/site/planningAnchors";
import { MenuButton, MenuIcon, MenuLink, useDismiss } from "./menuParts";

/** The links of Functies in the menu on a phone: the overview, then the page of each module that has one. */
export function featureMenuLinks(): Array<{
  key: TextKey;
  title: TextKey;
  to: string;
  icon: LucideIcon;
  body?: TextKey;
}> {
  return [
    {
      key: "site.nav.features.all",
      title: "site.nav.features.all",
      to: href("features"),
      icon: LayoutGrid,
      body: "site.nav.features.all.body",
    },
    ...siteModules
      .filter((module) => module.page)
      .map((module) => ({
        key: moduleTitleKey(module.key),
        title: moduleTitleKey(module.key),
        to: module.page!,
        icon: module.icon,
      })),
  ];
}

/** Where a function in the menu goes: its part on the page of its module. */
function functionHref(module: SiteModule, name: string): string {
  return module.key === "core"
    ? featureHref(name as FeatureAnchor)
    : planningHref(name as PlanningAnchor);
}

/**
 * The large menu of Functies in the header: the overview of all features, then per module that has
 * a page every function with its icon, each a link to its part. Under it the modules that come later,
 * each a link to its block on Functies. Opens with a click or Enter, shuts with Escape, a click
 * outside or a link. It spans the width of the header.
 */
export function FeaturesMenu() {
  const text = useText();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = () => setOpen(false);
  useDismiss(open, close, ref);
  const withPage = siteModules.filter((module) => module.page);
  const later = siteModules.filter((module) => !module.page);

  return (
    <div ref={ref}>
      <MenuButton
        open={open}
        controls={id}
        current={pathname.startsWith(href("features"))}
        onClick={() => setOpen((value) => !value)}
      >
        {text("site.nav.features")}
      </MenuButton>
      <div
        id={id}
        hidden={!open}
        data-menu="features"
        className="absolute inset-x-0 top-full border-b border-border-subtle bg-surface-overlay shadow-md"
      >
        {/* The modules get the whole width, in proportion to their functions, and every row of
            functions has the same height: a name takes at most two lines. */}
        <div className="mx-auto grid max-w-[1120px] gap-10 px-6 pt-6 pb-5 lg:grid-cols-2 min-[1180px]:grid-cols-[3fr_2fr]">
          {withPage.map((module) => (
            <section
              key={module.key}
              data-menu-module={module.key}
              className="min-w-0"
            >
              <div className="mb-2 flex h-11 items-center justify-between gap-3 border-b border-border-subtle pb-2.5">
                <RouterLink
                  to={module.page!}
                  end
                  onClick={close}
                  className={cx(
                    "group flex items-center gap-2.5 rounded-md text-text-primary no-underline",
                    focusRing,
                  )}
                >
                  <MenuIcon icon={module.icon} size="sm" />
                  <span className="text-[15px] font-[650] whitespace-nowrap group-hover:text-interactive">
                    {text(moduleTitleKey(module.key))}
                  </span>
                </RouterLink>
                <RoadmapStageBadge stage={module.stage} />
              </div>
              <ul
                className={cx(
                  "m-0 grid list-none grid-cols-2 gap-x-2 p-0",
                  module.functions.length > 10 && "min-[1180px]:grid-cols-3",
                )}
              >
                {module.functions.map((name) => (
                  <li key={name}>
                    <MenuLink
                      to={functionHref(module, name)}
                      icon={functionIcons[`${module.key}.${name}`]}
                      title={text(functionTitleKey(module.key, name))}
                      size="sm"
                      fixedHeight
                      onClick={close}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="border-t border-border-subtle bg-surface-raised">
          <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3">
            <RoadmapStageBadge stage="later" />
            <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
              {later.map((module) => (
                <li key={module.key}>
                  <RouterLink
                    to={`${href("features")}#${module.anchor}`}
                    onClick={close}
                    className={cx(
                      "flex items-center gap-2 rounded-sm py-1 text-[13.5px] text-text-secondary no-underline hover:text-text-primary",
                      focusRing,
                    )}
                  >
                    <module.icon
                      aria-hidden="true"
                      size={15}
                      strokeWidth={1.75}
                      className="text-text-muted"
                    />
                    {text(moduleTitleKey(module.key))}
                  </RouterLink>
                </li>
              ))}
            </ul>
            <RouterLink
              to={href("features")}
              end
              onClick={close}
              className={cx(
                "group ml-auto flex items-center gap-2 rounded-md py-1.5 pl-3 text-[14px] font-semibold text-interactive no-underline",
                focusRing,
              )}
            >
              <LayoutGrid aria-hidden="true" size={16} strokeWidth={1.75} />
              {text("site.nav.features.all")}
              <ArrowRight
                aria-hidden="true"
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  );
}
