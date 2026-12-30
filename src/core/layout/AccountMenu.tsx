import { useState } from "react";
import { useNavigate } from "react-router";
import { useText } from "~/core/i18n/useText";
import { Avatar, Dropdown, setTheme, shownTheme } from "~/core/ui";

export interface AccountMenuProps {
  /** Your own name: the initials, and at the top of the menu who is signed in. */
  name: string;
  settingsHref: string;
  /** Where Account goes: the part Account of Instellingen. By default where Instellingen goes. */
  accountHref?: string;
  onSignOut: () => void;
}

/**
 * Your avatar of 30 at the right of the top bar (O.39, DESIGN 11.1): your name at the top in grey, then Instellingen,
 * Account, Licht or Donker, a line and Uitloggen. A screen reader hears who is signed in.
 */
export function AccountMenu({ name, settingsHref, accountHref = settingsHref, onSignOut }: AccountMenuProps) {
  const text = useText();
  const navigate = useNavigate();
  // The label says where a choice goes: Donker while it shows light, Licht while it shows dark.
  const [dark, setDark] = useState(() => (typeof document === "undefined" ? false : shownTheme() === "dark"));
  return (
    <Dropdown
      align="end"
      header={
        <>
          <p className="m-0 text-[12px] leading-[18px] text-text-muted [overflow-wrap:anywhere]">
            <span className="sr-only">{text("app.account.signedIn")} </span>
            {name}
          </p>
        </>
      }
      buttonClassName="grid size-[30px] cursor-pointer place-items-center rounded-full"
      trigger={
        <>
          <span className="sr-only">{text("app.account.label")}</span>
          <Avatar name={name} size="bar" />
        </>
      }
      items={[
        {
          label: text("app.account.settings"),
          onSelect: () => void navigate(settingsHref),
        },
        {
          label: text("app.account.account"),
          onSelect: () => void navigate(accountHref),
        },
        {
          label: text(dark ? "app.account.light" : "app.account.dark"),
          onSelect: () => {
            setTheme(dark ? "light" : "dark");
            setDark(!dark);
          },
        },
        {
          label: text("app.account.signOut"),
          onSelect: onSignOut,
          divider: true,
        },
      ]}
    />
  );
}
