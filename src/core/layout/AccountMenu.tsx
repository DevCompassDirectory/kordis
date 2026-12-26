import { useState } from "react";
import { useNavigate } from "react-router";
import { useText } from "~/core/i18n/useText";
import { Avatar, Dropdown, setTheme, shownTheme } from "~/core/ui";

export interface AccountMenuProps {
  /** Your own name: the initials, and at the top of the menu who is signed in. */
  name: string;
  settingsHref: string;
  onSignOut: () => void;
}

/**
 * Your avatar at the right of the top bar, with Instellingen, Licht or Donker, and Uitloggen (DESIGN 5.4).
 * The menu says at the top who is signed in, and a line stands above Uitloggen.
 */
export function AccountMenu({
  name,
  settingsHref,
  onSignOut,
}: AccountMenuProps) {
  const text = useText();
  const navigate = useNavigate();
  // The label says where a choice goes: Donker while it shows light, Licht while it shows dark.
  const [dark, setDark] = useState(() =>
    typeof document === "undefined" ? false : shownTheme() === "dark",
  );
  return (
    <Dropdown
      align="end"
      header={
        <>
          <p className="m-0 text-[12px] leading-[18px] text-text-muted">
            {text("app.account.signedIn")}{" "}
          </p>
          <p className="m-0 text-[14px] leading-5 font-semibold text-text-primary [overflow-wrap:anywhere]">
            {name}
          </p>
        </>
      }
      buttonClassName="grid size-8 cursor-pointer place-items-center rounded-full"
      trigger={
        <>
          <span className="sr-only">{text("app.account.label")}</span>
          <Avatar name={name} />
        </>
      }
      items={[
        {
          label: text("app.account.settings"),
          onSelect: () => void navigate(settingsHref),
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
