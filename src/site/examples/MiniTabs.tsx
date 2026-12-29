import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";

export type MiniTab = "setup" | "ask" | "team" | "dossiers";

const tabs: MiniTab[] = ["setup", "ask", "team", "dossiers"];

/** The four tabs of a project in a window (a-ptabs): Opzet, Uitvragen, Inplannen and Dossiers. */
export function MiniTabs({ current }: { current: MiniTab }) {
  const text = useText();
  return (
    <div className="mt-3.5 mb-4 flex gap-3.5 overflow-hidden border-b border-border-faint text-[12.5px] @min-[480px]:gap-[22px] @min-[480px]:text-[13.5px]">
      {tabs.map((tab) => (
        <span
          key={tab}
          data-current={tab === current ? "" : undefined}
          className={cx(
            "-mb-px border-b-2 py-2 whitespace-nowrap",
            tab === current ? "border-interactive font-semibold text-text-primary" : "border-transparent text-text-secondary",
          )}
        >
          {text(`site.example.tab.${tab}`)}
        </span>
      ))}
    </div>
  );
}
