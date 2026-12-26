// H6 Instellingen, Agenda koppelen (step 3.4, FLOWS KE-9, ARCHITECTUUR 3.85, H6 10). Two parts. Je shifts in je
// eigen agenda: an address his own calendar fetches, with his shifts. The address is shown once; after that only
// that there is one. Whoever manages projects makes an address per project from the project (E4). Je eigen
// agenda's in Kordis (P.17): the calendars whose busy times count in Kordis, for everyone with an account.
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/calendar";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { SettingsBlock } from "~/core/patterns";
import { Card } from "~/core/ui";
import { CalendarFeedBlock } from "~/modules/settings/components/calendar/CalendarFeedBlock";
import { HowToAdd } from "~/modules/settings/components/calendar/HowToAdd";
import { OwnCalendars } from "~/modules/settings/components/calendar/OwnCalendars";
import { SettingsShell } from "~/modules/settings/components/SettingsShell";

export default function CalendarLinkPage() {
  const text = useText();
  const party = useActiveParty();
  const managesProjects =
    party.status === "ready" &&
    party.party.canHostProjects &&
    hasPermission(party.party.role, "project.create");
  // An employee or a crewlid: without his own calendars a planner does not know when he is busy (PL-11).
  const staff =
    party.status === "ready" &&
    (party.party.role === "employee" || party.party.role === "crew");

  return (
    <div data-page="settings-calendar">
      <SettingsShell title={text("calendar.title")}>
        {/* Two parts, gap-8 between them as between the parts of Opzet (redesign rule 6). */}
        <div className="flex flex-col gap-8">
          <section
            aria-labelledby="calendar-out-title"
            className="flex flex-col gap-4"
          >
            <div className="flex min-h-[34px] items-center">
              <h2
                id="calendar-out-title"
                className="m-0 text-[15px] leading-6 font-semibold"
              >
                {text("calendar.out.title")}
              </h2>
            </div>
            {/* The address with what it does on the left of its button, and under a line what the agenda gets
            from it, as a block of a settings card (KORDIS-DESIGN 11.9). */}
            <Card title={text("calendar.address.title")}>
              <div className="border-b border-border-subtle pb-4">
                <CalendarFeedBlock intro={text("calendar.out.lead")} />
              </div>
              <SettingsBlock
                title={text("calendar.contains.title")}
                description={text("calendar.contains.shifts")}
              >
                <p className="m-0 text-[13px] leading-5 text-text-secondary">
                  {text("calendar.out.status")}
                </p>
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
              flush
              footer={
                <p className="m-0 text-[13px] leading-5 text-text-muted">
                  {text("calendar.delay")}
                </p>
              }
            >
              <HowToAdd bare />
            </Card>
          </section>
          <OwnCalendars staff={staff} />
        </div>
      </SettingsShell>
    </div>
  );
}
