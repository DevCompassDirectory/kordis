// H6 Instellingen, Agenda koppelen (step 3.4, FLOWS KE-9, ARCHITECTUUR 3.85). One way: an address his own
// calendar fetches, with his accepted jobs. The address is shown once; after that only that there is one.
// Whoever manages projects makes an address per project from the project (E4).
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/calendar";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { CalendarFeedBlock } from "~/modules/settings/components/calendar/CalendarFeedBlock";
import { HowToAdd } from "~/modules/settings/components/calendar/HowToAdd";
import { SettingsSection, SettingsShell } from "~/modules/settings/components/SettingsShell";

export default function CalendarLinkPage() {
  const text = useText();
  const party = useActiveParty();
  const managesProjects = party.status === "ready" && party.party.canHostProjects && hasPermission(party.party.role, "project.create");

  return (
    <div data-page="settings-calendar">
      <SettingsShell title={text("calendar.title")}>
        <p className="m-0 mb-6 text-[14px] leading-[22px] text-text-secondary">{text("calendar.lead")}</p>
        <SettingsSection>
          <CalendarFeedBlock />
        </SettingsSection>
        <SettingsSection title={text("calendar.how.title")}>
          <HowToAdd />
          <p className="m-0 text-[13px] leading-5 text-text-muted">{text("calendar.delay")}</p>
        </SettingsSection>
        <SettingsSection title={text("calendar.contains.title")}>
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("calendar.contains.body")}</p>
        </SettingsSection>
        {managesProjects && (
          <SettingsSection>
            <p data-calendar-project-note="" className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text("calendar.project")}
            </p>
          </SettingsSection>
        )}
      </SettingsShell>
    </div>
  );
}
