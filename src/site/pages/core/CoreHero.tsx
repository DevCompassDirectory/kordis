import { type CSSProperties, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { useSeq } from "~/site/blocks/play";
import { Avatar } from "~/site/pages/home/Avatar";
import { coreProject, heroDossiers, heroTotal } from "./fixtures";

/**
 * The window in the opening of Mensen en dossiers (O.19): the dossiers of Festival Zuid fill when the page
 * opens, and the one that is done shows its outcome last. The only green on the page outside the outcome part.
 */
export function CoreHero() {
  const text = useText();
  const ref = useRef<HTMLDivElement>(null);
  const seq = useSeq(ref);
  return (
    <SiteWindow title={`${coreProject.name} · ${text("site.core.win.dossiers")}`} label={text("site.core.hero.label")} side="dossiers">
      <div ref={ref} data-seq={seq} data-core-hero="">
        {heroDossiers.map((dossier, index) => {
          const share = Math.round((dossier.answered / heroTotal) * 100);
          return (
            <div key={dossier.name} className="flex min-w-0 items-center gap-3 border-t border-border-faint py-3 first:border-t-0" style={{ "--i": index } as CSSProperties}>
              <Avatar name={dossier.name} tone={dossier.tone} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                  <b className="min-w-0 truncate font-semibold">{dossier.name}</b>
                  <small className="flex-none text-[12px] text-text-muted tabular-nums">
                    {text("site.core.win.questions", { count: dossier.answered, total: heroTotal })}
                  </small>
                </div>
                <small className="block truncate text-[12px] text-text-muted">{dossier.role}</small>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
                  <div data-fill="" className="h-full rounded-full bg-interactive" style={{ width: `${share}%`, "--i": index } as CSSProperties} />
                </div>
              </div>
              <span className="flex-none text-right sm:w-[104px]">
                {dossier.outcome && (
                  <span
                    data-late=""
                    data-outcome={dossier.outcome}
                    className={cx(
                      "inline-block rounded-full border px-2.5 py-0.5 text-[12px] font-semibold",
                      "border-outcome-independent-br bg-outcome-independent-bg text-outcome-independent-fg",
                    )}
                  >
                    {text("site.home.dossier.outcome.independent")}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </SiteWindow>
  );
}
