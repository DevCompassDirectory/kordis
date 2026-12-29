import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { eOrg } from "./fixtures";

export type MiniNav = "start" | "projects" | "board" | "agenda" | "network" | "dossiers";

const items: MiniNav[] = ["start", "projects", "board", "agenda", "network", "dossiers"];

/** The side bar of the app in a window (a-side): the company and the six parts. Only in a window of 720 pixels or wider. */
export function MiniSide({ current }: { current: MiniNav }) {
  const text = useText();
  return (
    <div data-mini-side="" className="hidden flex-col gap-0.5 border-r border-border-faint bg-surface-side px-2.5 py-3.5 @min-[720px]:flex">
      <b className="px-2 pt-1.5 pb-3 text-[13px]">{eOrg}</b>
      {items.map((item) => (
        <span
          key={item}
          data-current={item === current ? "" : undefined}
          className={cx(
            "rounded-[7px] px-2 py-1.5",
            item === current ? "bg-surface font-semibold text-interactive shadow-pick" : "text-text-secondary",
          )}
        >
          {text(`site.example.nav.${item}`)}
        </span>
      ))}
    </div>
  );
}
