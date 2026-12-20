import { type KeyboardEvent, useRef } from "react";
import { cx, focusRing } from "./focus";

export interface TabsProps {
  tabs: Array<{ key: string; label: string; count?: number }>;
  active: string;
  onChange: (key: string) => void;
}

/** The ids that tie a tab and its panel together. The page renders the panel with these. */
export function tabPanelProps(key: string) {
  return { id: `tabpanel-${key}`, role: "tabpanel" as const, "aria-labelledby": `tab-${key}`, tabIndex: 0 };
}

/**
 * Tabs on one page (KORDIS-DESIGN 4.10). Only the chosen tab is in the Tab order; the arrows, Home and
 * End move and choose at once. A tab with its own address is PageTabs (COMPONENTS 4).
 */
export function Tabs({ tabs, active, onChange }: TabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const index = Math.max(
    0,
    tabs.findIndex((tab) => tab.key === active),
  );

  const go = (next: number) => {
    const tab = tabs[(next + tabs.length) % tabs.length]!;
    onChange(tab.key);
    refs.current[tab.key]?.focus();
  };

  const onKey = (event: KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      go(moves[event.key]!);
    }
  };

  return (
    <div role="tablist" onKeyDown={onKey} className="flex gap-1 overflow-x-auto border-b border-border-subtle">
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <button
            key={tab.key}
            ref={(element) => {
              refs.current[tab.key] = element;
            }}
            id={`tab-${tab.key}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`tabpanel-${tab.key}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.key)}
            className={cx(
              "-mb-px inline-flex items-center gap-1.5 rounded-t-sm border-b-2 px-3 py-2.5 text-[14px] font-medium whitespace-nowrap",
              selected ? "border-interactive text-interactive" : "border-transparent text-text-secondary hover:text-text-primary",
              focusRing,
            )}
          >
            {tab.label}
            {tab.count !== undefined && <span className="text-[12px] text-text-muted tabular-nums">{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
