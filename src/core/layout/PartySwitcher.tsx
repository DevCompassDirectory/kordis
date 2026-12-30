import { ChevronsUpDown } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { cx, Dropdown, initials } from "~/core/ui";
import { useShell } from "./shell";

/** What the switcher needs to know of a company: the shape of ActiveParty, without the rest. */
export interface SwitcherParty {
  orgId: string;
  name: string;
  /** What you are here, in words: your role in a company, or Zzp'er and Zzp'er met mensen for your own business. */
  roleLabel?: string;
}

export interface PartySwitcherProps {
  parties: SwitcherParty[];
  active: SwitcherParty;
  onSwitch: (party: SwitcherParty) => void;
  /** For the catalog. In the app the shell keeps it. */
  collapsed?: boolean;
}

/**
 * The company block at the top of the menu (O.38, DESIGN 5.4): a purple tile of 26 with the initials, the name and
 * what you are there. With more than one company it is a button with ⇅ that opens the menu to switch; with one there
 * is nothing to switch to (COMPONENTS 5.4). Collapsed, only the tile.
 */
export function PartySwitcher({ parties, active, onSwitch, collapsed: given }: PartySwitcherProps) {
  const text = useText();
  const shell = useShell();
  const collapsed = given ?? shell?.collapsed ?? false;
  const others = parties.filter((party) => party.orgId !== active.orgId);
  const hidden = collapsed ? "md:sr-only" : "";
  const face = (
    <span className={cx("flex w-full min-w-0 items-center gap-2.5 text-left", collapsed && "md:justify-center")}>
      <span
        aria-hidden="true"
        className="grid size-[26px] flex-none place-items-center rounded-lg bg-interactive text-[11px] leading-none font-semibold text-on-interactive"
      >
        {initials(active.name)}
      </span>
      <span className={cx("flex min-w-0 flex-col", hidden)}>
        <span className="sr-only">{text("app.switcher.label")} </span>
        <span className="truncate text-[14px] leading-[18px] font-[650] text-text-primary">{active.name}</span>
        {active.roleLabel && <span className="truncate text-[12px] leading-4 text-text-muted">{active.roleLabel}</span>}
      </span>
      {others.length > 0 && <ChevronsUpDown aria-hidden="true" strokeWidth={1.6} className={cx("ml-auto size-3.5 flex-none text-text-muted", hidden)} />}
    </span>
  );
  const frame = cx("rounded-lg px-2 py-1.5", collapsed && "md:px-0");

  if (others.length === 0) {
    return (
      <div data-switcher="single" className={frame}>
        {face}
      </div>
    );
  }
  return (
    <div data-switcher="many">
      <Dropdown
        block
        buttonClassName={cx(frame, "flex w-full hover:bg-surface-side-hover")}
        trigger={face}
        items={others.map((party) => ({ label: text("app.switcher.switch", { name: party.name }), onSelect: () => onSwitch(party) }))}
      />
    </div>
  );
}
