import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { eH2, eText } from "~/site/blocks/heading";
import { ScrollStory } from "~/site/blocks/ScrollStory";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { Avatar } from "~/site/pages/home/Avatar";
import { coreProject, onceConfirmed, oncePeople, onceRoleQuestions } from "./fixtures";

// When each person gets the questions of the role, and when he is confirmed, as a share of the scroll.
const readyAt = (index: number) => 0.14 + index * 0.035;
const confirmedAt = (index: number) => 0.6 + index * 0.035;

/**
 * Een keer bijhouden, bij elke klus gebruiken (O.19): the eleven questions of the role are answered once,
 * and while you scroll they stand ready with twelve podiumbouwers, who are then confirmed one by one.
 * Standing still (a phone, less motion, or too low a screen) it shows the end: nine of twelve confirmed.
 */
export function OnceScene() {
  const text = useText();
  return (
    <ScrollStory id="een-keer" labelledBy="once-title" run="300vh" line>
      {({ live, p }) => {
        const answered = !live || p >= 0.06;
        const confirmed = oncePeople.filter((_, index) => index < onceConfirmed && (!live || p >= confirmedAt(index))).length;
        return (
          <div className="grid items-center gap-[clamp(2rem,6vw,6rem)] min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <h2 id="once-title" className={cx(eH2, "max-w-[22ch] text-balance")}>
                {text("site.core.once.title")}
              </h2>
              <p className={cx(eText, "max-w-[46ch]")}>{text("site.core.once.body")}</p>
            </div>
            <SiteWindow title={`${coreProject.name} · ${coreProject.role}`} label={text("site.core.once.label")}>
              <div
                data-once-role=""
                data-on={answered ? "" : undefined}
                className={cx(
                  "mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] px-3 py-2.5 ring-1 ring-inset transition-colors duration-300",
                  answered ? "bg-interactive-subtle ring-interactive" : "bg-surface-sunken ring-border-subtle",
                )}
              >
                <b className="font-semibold">{text("site.core.once.questions", { count: onceRoleQuestions })}</b>
                <span className={cx("text-[12.5px] font-semibold", answered ? "text-interactive" : "text-text-muted")}>{text("site.core.once.done")}</span>
              </div>
              <div className="mb-2 flex justify-end">
                <span data-once-count="" className="text-[12.5px] font-semibold text-interactive tabular-nums">
                  {text("site.core.once.count", { count: confirmed, total: oncePeople.length })}
                </span>
              </div>
              <ul className="m-0 grid list-none grid-cols-1 gap-x-4 p-0 @min-[460px]:grid-cols-2">
                {oncePeople.map((name, index) => {
                  const ready = !live || p >= readyAt(index);
                  const done = index < onceConfirmed && (!live || p >= confirmedAt(index));
                  return (
                    <li
                      key={name}
                      data-once-person={done ? "confirmed" : ready ? "ready" : "waiting"}
                      className={cx("flex min-w-0 items-center gap-2.5 border-t border-border-faint py-2", live && "transition-opacity duration-300", !ready && "opacity-35")}
                    >
                      <Avatar name={name} tone={done ? "brand" : "grey"} />
                      <span className="min-w-0 flex-1">
                        <b className="block truncate text-[13px] font-semibold">{name}</b>
                        <small className={cx("block truncate text-[11.5px]", done ? "font-semibold text-interactive" : "text-text-muted")}>
                          {ready ? text(done ? "site.core.once.confirmed" : "site.core.once.copied") : " "}
                        </small>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </SiteWindow>
          </div>
        );
      }}
    </ScrollStory>
  );
}
