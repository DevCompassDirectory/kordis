// Praktisch beside the chat of a project (J4, O.55): where it is, where to park, who is there on the day and when the
// first shift begins. It comes from Opzet; a fact that is not filled in is left out.
import "~/core/i18n/messages";
import type { ReactNode } from "react";
import { formatShortDay, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { shiftTimeZone } from "~/core/patterns";
import { Card, cx, focusRing } from "~/core/ui";
import type { PlanningShift } from "~/modules/projects/planning";
import type { Project } from "~/modules/projects/projects";

/** Name, address and city, without the city twice when the address has it already as a word. */
export function placeLine(project: Pick<Project, "locationName" | "address" | "city">): string {
  const parts = [project.locationName, project.address].filter((p): p is string => Boolean(p?.trim()));
  const city = project.city?.trim();
  if (city) {
    // "Ede" is in "Edelweissstraat", but that street does not name the city.
    const word = new RegExp(`(^|[^\\p{L}])${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "iu");
    if (!parts.some((p) => word.test(p))) parts.push(city);
  }
  return parts.join(", ");
}

/** The number to dial: "+31 (0)6 1234" dials +3161234, without the 0 that is only for calling inside the country. */
export function dialNumber(phone: string): string {
  return phone.replace(/\(0\)/g, "").replace(/[^+\d]/g, "");
}

export function firstShift(shifts: PlanningShift[] | undefined): PlanningShift | null {
  if (!shifts || shifts.length === 0) return null;
  return [...shifts].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0] ?? null;
}

/** Whether Praktisch has anything to show, so the chat gives it no place when it has not. */
export function hasPractical(project: Project, shifts?: PlanningShift[]): boolean {
  const contact = project.contact;
  return Boolean(placeLine(project) || contact?.parking || contact?.name || contact?.phone || firstShift(shifts));
}

export function ProjectPractical({ project, shifts }: { project: Project; shifts?: PlanningShift[] }) {
  const text = useText();
  const contact = project.contact;
  const first = firstShift(shifts);
  const link = cx("whitespace-nowrap text-text-primary no-underline hover:text-interactive", focusRing);
  // The name and under it the number, so a narrow column never breaks between them.
  const onSite: ReactNode =
    contact?.name || contact?.phone ? (
      <span className="flex flex-col">
        {contact.name && <span>{contact.name}</span>}
        {contact.phone && (
          <a href={`tel:${dialNumber(contact.phone)}`} className={cx(link, "w-fit")}>
            {contact.phone}
          </a>
        )}
      </span>
    ) : null;
  const rows: Array<[string, ReactNode]> = [
    [text("chat.practical.where"), placeLine(project) || null],
    [text("chat.practical.parking"), contact?.parking ?? null],
    [text("chat.practical.onSite"), onSite],
    [text("chat.practical.firstShift"), first ? `${formatShortDay(first.day)}, ${formatTime(first.startsAt, shiftTimeZone)}` : null],
  ];
  const shown = rows.filter(([, value]) => value);
  if (shown.length === 0) return null;
  return (
    <Card title={text("chat.practical")} as="h2" region>
      <dl data-practical="" className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[13.5px] leading-[21px]">
        {shown.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-text-secondary">{label}</dt>
            <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
