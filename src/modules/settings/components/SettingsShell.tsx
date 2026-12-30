// The frame of every page of Instellingen (H1 3): the title Instellingen, with the menu as tabs under it, as the
// parts of a project are tabs under its name. The top bar and the tab of the browser name the part you are in.
// On a phone the tabs scroll sideways. The tabs and the cards share one right edge (880 pixels).
import type { ReactNode } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/app";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { type PageBar, PageShell, PageTabs } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { settingsNavigation } from "~/modules/settings/settingsNav";

const column = "max-w-[880px]";

export function SettingsShell({
  title,
  lead,
  bar,
  children,
}: {
  /** The name of the part, such as Onderneming: in the top bar and the tab of the browser. */
  title: string;
  /** What the part is for, in a sentence, under the tabs. */
  lead?: string;
  /** Only for a form, such as Opslaan on Onderneming: the bar at the bottom. */
  bar?: PageBar;
  children: ReactNode;
}) {
  const text = useText();
  const state = useActiveParty();
  const items = state.status === "ready" ? settingsNavigation(state.party) : [];
  const tabs = items.map((item) => ({
    key: item.route,
    label: text(item.labelKey),
    href: href(item.route),
  }));
  return (
    <PageShell
      title={text("app.nav.settings")}
      pageName={title}
      primaryAction={null}
      bar={bar}
      width="wide"
      tabs={
        tabs.length > 0 ? (
          <div className={column}>
            <PageTabs tabs={tabs} label={text("app.nav.settings")} />
          </div>
        ) : undefined
      }
    >
      <div className={`flex ${column} flex-col gap-4`}>
        {lead && <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{lead}</p>}
        {children}
      </div>
    </PageShell>
  );
}
