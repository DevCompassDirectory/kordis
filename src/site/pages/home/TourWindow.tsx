import { cx } from "~/core/ui";
import { eProject } from "~/site/examples/fixtures";
import { MiniProjectHead } from "~/site/examples/MiniProjectHead";
import { MiniTabs } from "~/site/examples/MiniTabs";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { panes, paneTabs } from "./panes";

/**
 * The window of the tour: Festival Zuid with the tab of the current step. All four panes stand in one
 * cell, so the window keeps its height; only the current one is visible.
 */
export function TourWindow({ index, ps, live }: { index: number; ps: readonly number[]; live: boolean }) {
  return (
    <SiteWindow title={eProject.name} side="projects">
      <MiniProjectHead name={eProject.name} when={eProject.when} />
      <MiniTabs current={paneTabs[index]!} />
      <div className="grid text-[13.5px] leading-[1.4] [&>*]:[grid-area:1/1]">
        {panes.map((Pane, at) => (
          <div
            key={at}
            data-pane-current={at === index ? "" : undefined}
            className={cx(
              "min-w-0",
              live && "min-h-[392px]",
              live && (at === index ? "visible translate-y-0 opacity-100 transition-[opacity,translate] delay-100 duration-[450ms]" : "invisible translate-y-3.5 opacity-0 transition-[opacity,translate,visibility] duration-[450ms]"),
              !live && at !== index && "hidden",
            )}
          >
            <Pane p={ps[at] ?? 1} live={live} />
          </div>
        ))}
      </div>
    </SiteWindow>
  );
}
