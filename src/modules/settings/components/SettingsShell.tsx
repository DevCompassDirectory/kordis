// The frame of every page of Instellingen (H1 3): the shell of the app with the menu as tabs under the
// title. On a phone the tabs scroll sideways.
import type { ReactNode } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { PageShell, PageTabs } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { settingsNavigation } from "~/modules/settings/settingsNav";

export function SettingsShell({
  title,
  children,
}: {
  title: string;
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
      title={title}
      primaryAction={null}
      tabs={
        tabs.length > 0 ? (
          <PageTabs tabs={tabs} label={text("app.nav.settings")} />
        ) : undefined
      }
    >
      {children}
    </PageShell>
  );
}

/** A part of a settings page: a heading and what belongs to it, divided by a line. */
export function SettingsSection({
  title,
  headingId,
  children,
}: {
  title?: string;
  headingId?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 border-b border-border-subtle py-6 first:pt-0 last:border-b-0">
      {title && (
        <h2 id={headingId} className="m-0 text-[16px] leading-6 font-semibold">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}
