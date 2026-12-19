import { useEffect, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { statusLabelKey } from "~/core/status/labels";
import { cx, focusRing } from "~/core/ui";
import { moduleTitleKey, siteModules } from "~/site/modules";

// The timeline of the product as a bar under the header (A02 3): the eight modules on one line, in
// the order we build them, each a point in the form of its stage. It stays in view while scrolling
// and marks the module you are reading. A point is a link to its block.

/** The anchor of the module block in the middle of the screen, or null before any is. */
function useCurrentModule(): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const blocks = siteModules.map((module) => document.getElementById(module.anchor)).filter((node): node is HTMLElement => node !== null);
    // Entries only report what changed, so keep the state of every block and take the first one in
    // the order of the page that crosses the middle of the screen.
    const inMiddle = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => inMiddle.set(entry.target.id, entry.isIntersecting));
        const first = siteModules.find((module) => inMiddle.get(module.anchor));
        if (first) setCurrent(first.anchor);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    blocks.forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, []);
  return current;
}

const points = {
  available: "border-interactive bg-interactive text-on-interactive",
  building: "border-interactive bg-interactive-subtle text-interactive",
  next: "border-interactive bg-surface text-interactive",
  later: "border-dashed border-border-strong bg-surface text-text-muted",
};

export function ModuleBar() {
  const text = useText();
  const current = useCurrentModule();
  return (
    <nav
      aria-label={text("site.features.legend")}
      className="sticky top-[65px] z-[9] border-b border-border-subtle bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] backdrop-blur-[10px]"
    >
      <ol className="mx-auto my-0 flex max-w-[1120px] list-none gap-1 overflow-x-auto px-6 py-3 [scrollbar-width:none]">
        {siteModules.map((module, index) => {
          const Icon = module.icon;
          const here = current === module.anchor;
          return (
            <li key={module.key} data-bar-module={module.key} className="relative flex flex-none items-center">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={cx("mr-1 h-0.5 w-4 lg:w-6", module.stage === "later" ? "border-t-2 border-dashed border-border-default" : "bg-interactive")}
                />
              )}
              <a
                href={`#${module.anchor}`}
                aria-current={here ? "location" : undefined}
                title={module.stage === "later" ? text(moduleTitleKey(module.key)) : undefined}
                className={cx(
                  "flex items-center gap-2 rounded-full p-1 text-[13px]",
                  module.stage !== "later" && "pr-3",
                  " font-medium whitespace-nowrap no-underline transition-colors duration-200",
                  here ? "bg-interactive-subtle text-text-primary" : "text-text-secondary hover:text-text-primary",
                  focusRing,
                )}
              >
                <span aria-hidden="true" className={cx("grid size-7 place-items-center rounded-full border-2", points[module.stage])}>
                  <Icon size={14} strokeWidth={2} />
                </span>
                {/* What comes later is a point without a name in the bar, so the bar fits and is quieter. */}
                <span className={cx(module.stage === "later" && "sr-only")}>{text(moduleTitleKey(module.key))}</span>
                <span className="sr-only">, {text(statusLabelKey.roadmap_stage[module.stage])}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
