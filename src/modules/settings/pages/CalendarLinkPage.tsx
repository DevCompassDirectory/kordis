// H6 Instellingen, Agenda koppelen (step 3.4, FLOWS KE-9, ARCHITECTUUR 3.85). One way: an address his own
// calendar fetches, with his accepted jobs. The address is shown once; after that only that there is one.
// Whoever manages projects makes an address per project from the project (E4).
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/calendar";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { SettingsBlock } from "~/core/patterns";
import { Card } from "~/core/ui";
import { CalendarFeedBlock } from "~/modules/settings/components/calendar/CalendarFeedBlock";
import { HowToAdd } from "~/modules/settings/components/calendar/HowToAdd";
import { SettingsShell } from "~/modules/settings/components/SettingsShell";

export default function CalendarLinkPage() {
  const text = useText();
  const party = useActiveParty();
  const managesProjects =
    party.status === "ready" &&
    party.party.canHostProjects &&
    hasPermission(party.party.role, "project.create");

  return (
    <div data-page="settings-calendar">
      <SettingsShell title={text("calendar.title")}>
        {/* The address with what it does on the left of its button, and under a line what the agenda gets
            from it, as a block of a settings card (KORDIS-DESIGN 11.9). */}
        <Card title={text("calendar.address.title")} as="h2">
          <div className="border-b border-border-subtle pb-4">
            <CalendarFeedBlock intro={text("calendar.lead")} />
          </div>
          <SettingsBlock
            title={text("calendar.contains.title")}
            description={text("calendar.contains.body")}
          >
            {managesProjects && (
              <p
                data-calendar-project-note=""
                className="m-0 text-[13px] leading-5 text-text-secondary"
              >
                {text("calendar.project")}
              </p>
            )}
          </SettingsBlock>
        </Card>
        <Card
          title={text("calendar.how.title")}
          as="h2"
          flush
          footer={
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("calendar.delay")}
            </p>
          }
        >
          <HowToAdd bare />
        </Card>
      </SettingsShell>
    </div>
  );
}
