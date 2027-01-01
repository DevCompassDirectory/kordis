// What the items of the agenda say, and how they stand in the shared calendar (O.56, O.57, ARCHITECTUUR 3.206).
// A project is a bar in the colour of its stand: Vast, or Optie and Voorlopig lighter. A sole trader and an
// employee keep their kinds: a firm job or shift, one that waits, what he holds, and blocked days as stripes in
// the month and the week.
import {
  Ban,
  Briefcase,
  CalendarClock,
  Clock,
  type LucideIcon,
  Users,
} from "lucide-react";
import { addDays, formatDay, formatTime } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import {
  type CalendarEvent,
  type CalendarKind,
  type CalendarLegendItem,
  projectStand,
  shiftTimeZone,
} from "~/core/patterns";
import type {
  AgendaItem,
  AgendaPerson,
  AgendaProject,
  ItemKind,
} from "~/modules/agenda/agenda";

/** What an item says, in words: the name of its bar, and a row of the list of four weeks. */
export function itemText(text: TextFunction, item: AgendaItem): string {
  switch (item.kind) {
    case "job":
      return text("agenda.item.job", {
        projectName: item.projectName ?? "",
        orgName: item.orgName ?? "",
      });
    case "pending":
      return text("agenda.item.pending", {
        projectName: item.projectName ?? "",
      });
    case "held":
      return text("agenda.item.held", {
        orgName: item.orgName ?? "",
        date: formatDay(item.until!),
      });
    case "blocked":
      return text("agenda.item.blocked");
    case "project":
      return text("agenda.item.project", {
        projectName: item.projectName ?? "",
        count: item.project?.peopleCount ?? 0,
      });
    case "shift":
      return text("agenda.item.shift.short", {
        start: formatTime(item.shift!.startsAt, shiftTimeZone),
        projectName: item.projectName ?? "",
      });
  }
}

export const itemIcons: Record<ItemKind, LucideIcon> = {
  job: Briefcase,
  pending: Briefcase,
  held: Clock,
  blocked: Ban,
  project: Users,
  shift: CalendarClock,
};

/** Vast is purple, Optie and Voorlopig are lighter (Pascal, 01-01): the colour follows the stand, not the project. */
export const projectKind = (project: AgendaProject): CalendarKind =>
  projectStand(project.clientConfirmedAt, project.planningConfirmedAt) ===
  "firm"
    ? "project"
    : "voorlopig";

/** The line on a bar: filled of needed while places are open, else how many people. */
export const projectCount = (text: TextFunction, project: AgendaProject) =>
  project.open > 0
    ? text("agenda.bar.filled", {
        filled: project.filled,
        needed: project.needed,
      })
    : text("agenda.bar.people", { count: project.peopleCount });

/** A row in the window of a project: the lead with his role, a supplier with how many of his people. */
export function personLabel(text: TextFunction, person: AgendaPerson): string {
  if (person.kind === "crew") {
    const supplier = person.supplierName ?? person.name ?? "";
    const count = person.count ?? 0;
    if (!person.supplierSelf)
      return text("agenda.who.crew", { supplier, count });
    // He stands on a place himself: the count are the others.
    return count > 1
      ? text("agenda.who.crewSelf", { supplier, count: count - 1 })
      : supplier;
  }
  const name = person.name ?? "";
  return person.lead ? text("agenda.who.lead", { name }) : name;
}

/** A job and a shift that are firm are klus; one that waits is ja; held days are vraag (decision 11). */
function kindOf(item: AgendaItem): CalendarKind {
  switch (item.kind) {
    case "project":
      return item.project ? projectKind(item.project) : "project";
    case "shift":
      return item.shift?.confirmed ? "klus" : "ja";
    case "pending":
      return "ja";
    case "held":
      return "vraag";
    default:
      return "klus";
  }
}

/**
 * The items as events of the calendar. The key is the key of the item, so a click finds it back. Blocked days are
 * no event: they are the striped days of the month and the week (blockedDays). A job is a link to the job (F4)
 * for the sole trader whose job it is, so it also opens in a new tab; for an employee it only shows, as held
 * days do (ARCHITECTUUR 3.83).
 */
export function calendarEvents(
  text: TextFunction,
  items: AgendaItem[],
  { worker = false } = {},
): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  for (const item of items) {
    if (item.kind === "blocked") continue;
    const project = item.kind === "project" ? item.project : undefined;
    const job = item.kind === "job" || item.kind === "pending";
    events.push({
      key: item.key,
      from: item.startsOn,
      to: item.endsOn,
      title: project ? project.name : itemText(text, item),
      sub: project ? projectCount(text, project) : undefined,
      kind: kindOf(item),
      open: project ? project.open > 0 : undefined,
      href: job && worker && item.id ? href("job", { id: item.id }) : undefined,
      static: item.kind === "held" || (job && !worker) ? true : undefined,
      attrs: {
        "data-agenda-item": item.kind,
        "data-confirmed": item.shift ? String(item.shift.confirmed) : undefined,
      },
    });
  }
  return events;
}

/** Every blocked day inside a period: the striped days of the month and the week. */
export function blockedDays(
  items: AgendaItem[],
  from: string,
  to: string,
): string[] {
  const days: string[] = [];
  for (const item of items) {
    if (item.kind !== "blocked") continue;
    const start = item.startsOn < from ? from : item.startsOn;
    const end = item.endsOn > to ? to : item.endsOn;
    for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  }
  return days;
}

/** Under the calendar of whoever runs projects: Vast · Optie of voorlopig · Nog plekken open. */
export const companyLegend = (text: TextFunction): CalendarLegendItem[] => [
  { kind: "project", label: text("agenda.legend.firm") },
  { kind: "voorlopig", label: text("agenda.legend.provisional") },
  { kind: "open", label: text("agenda.legend.open") },
];
