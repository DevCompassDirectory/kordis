import { ChevronsUpDown } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { Avatar, cx, Dropdown } from "~/core/ui";

/** What the switcher needs to know of a company: the shape of ActiveParty, without the rest. */
export interface SwitcherParty {
  orgId: string;
  name: string;
  /** The role in a company, in words. Empty for your own business as a sole trader. */
  roleLabel?: string;
}

export interface PartySwitcherProps {
  parties: SwitcherParty[];
  active: SwitcherParty;
  onSwitch: (party: SwitcherParty) => void;
  collapsed: boolean;
}

/**
 * At the top of the rail, never hidden in a menu (DESIGN 5.4). With one company it is not a button:
 * there is nothing to switch to (COMPONENTS 5.4).
 */
export function PartySwitcher({ parties, active, onSwitch, collapsed }: PartySwitcherProps) {
  const text = useText();
  const others = parties.filter((party) => party.orgId !== active.orgId);
  const hidden = collapsed ? "sr-only" : "max-sm:sr-only";
  const face = (
    <span className={cx("flex w-full min-w-0 items-center gap-2.5 text-left", collapsed ? "justify-center" : "max-sm:justify-center")}>
      <Avatar name={active.name} size="sm" />
      <span className={cx("flex min-w-0 flex-col", hidden)}>
        <span className="sr-only">{text("app.switcher.label")} </span>
        <span className="truncate text-[13px] leading-[18px] font-medium text-text-primary">{active.name}</span>
        {active.roleLabel && <span className="truncate text-[11px] leading-[14px] text-text-muted">{active.roleLabel}</span>}
      </span>
      {others.length > 0 && <ChevronsUpDown aria-hidden="true" className={cx("ml-auto size-3.5 flex-none text-text-muted", hidden)} />}
    </span>
  );
  const frame = "rounded-md border border-border-subtle bg-surface px-2.5 py-2";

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
        buttonClassName={cx(frame, "flex hover:border-border-default")}
        trigger={face}
        items={others.map((party) => ({ label: text("app.switcher.switch", { name: party.name }), onSelect: () => onSwitch(party) }))}
      />
    </div>
  );
}
