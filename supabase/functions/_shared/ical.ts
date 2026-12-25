// The calendar file of Agenda koppelen (H6, step 3.4, ARCHITECTUUR 3.85), in the form of RFC 5545. Every job
// is one event over whole days. The texts come from TEKSTEN-APP-M3 5 through nl.json, under `shared`.
// Never a price, a term, an agreement or the state of a dossier: the database gives none.
import texts from "./mail/nl.json" with { type: "json" };

type FeedKey =
  | "calendar.feed.name"
  | "calendar.feed.job"
  | "calendar.feed.openJob"
  | "calendar.feed.openProject"
  | "calendar.feed.shift"
  | "calendar.feed.staffShift"
  | "calendar.feed.status"
  | "status.shift.unconfirmed"
  | "status.shift.confirmed"
  | "status.shift.awaiting_times";

export function feedText(key: FeedKey, values: Record<string, string> = {}): string {
  const template = (texts.shared as Record<string, string>)[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (all, name: string) => values[name] ?? all);
}

/** The paths the events link to. Kept equal to src/core/routing/paths.ts by a test. */
export const feedPaths = { job: "/klussen/:id", project: "/projecten/:id" } as const;

export interface PersonEvent {
  id: string;
  title: string;
  location: string | null;
  orgName: string;
  startsOn: string;
  endsOn: string;
  ownJob: boolean;
}

export interface ProjectEvent {
  id: string;
  name: string;
  roles: string | null;
  location: string | null;
  startsOn: string;
  endsOn: string;
  projectId: string;
}

/** A shift of the reader (0079): one event with its times. */
export interface ShiftEvent {
  id: string;
  bookingId: string | null;
  shift: string;
  projectName: string;
  role: string;
  orgName: string;
  employee: boolean;
  location: string | null;
  startsAt: string;
  endsAt: string;
  state: "unconfirmed" | "confirmed" | "awaiting_times";
}

export type Feed =
  | { kind: "person"; events: PersonEvent[]; shifts?: ShiftEvent[] }
  | { kind: "project"; name: string; events: ProjectEvent[] };

/** A TEXT value: backslash, semicolon, comma and a line break are escaped. */
export function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

const encoder = new TextEncoder();

/** A content line of at most 75 octets; the rest continues on lines that start with a space. Never splits a character. */
export function fold(line: string): string {
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const width = encoder.encode(char).length;
    // The first line holds 75 octets, a continued one 74 after its space.
    if (size + width > (parts.length === 0 ? 75 : 74)) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += char;
    size += width;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

/** 2026-12-24 as 20261224. */
function day(value: string): string {
  return value.replaceAll("-", "");
}

/** The day after, because the end of a whole-day event is not included. */
function dayAfter(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function stamp(now: Date): string {
  return now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** A moment in UTC, as 20270303T080000Z. */
function moment(value: string): string {
  return stamp(new Date(value));
}

function event(
  lines: string[],
  e: { id: string; startsOn?: string; endsOn?: string; startsAt?: string; endsAt?: string; summary: string; location: string | null; description: string; url: string | null; status?: "TENTATIVE" | "CONFIRMED" },
  now: Date,
) {
  lines.push("BEGIN:VEVENT");
  lines.push(`UID:${e.id}@kordis`);
  lines.push(`DTSTAMP:${stamp(now)}`);
  if (e.startsAt && e.endsAt) {
    lines.push(`DTSTART:${moment(e.startsAt)}`);
    lines.push(`DTEND:${moment(e.endsAt)}`);
  } else {
    lines.push(`DTSTART;VALUE=DATE:${day(e.startsOn ?? "")}`);
    lines.push(`DTEND;VALUE=DATE:${dayAfter(e.endsOn ?? "")}`);
  }
  if (e.status) lines.push(`STATUS:${e.status}`);
  lines.push(`SUMMARY:${escapeText(e.summary)}`);
  if (e.location) lines.push(`LOCATION:${escapeText(e.location)}`);
  if (e.description) lines.push(`DESCRIPTION:${escapeText(e.description)}`);
  if (e.url) lines.push(`URL:${e.url}`);
  lines.push("TRANSP:OPAQUE");
  lines.push("END:VEVENT");
}

/** The whole file, with CRLF line ends. `origin` is the address of the app, for the links back. */
export function calendarFile(feed: Feed, origin: string, now: Date): string {
  const name = feed.kind === "project" ? feed.name : feedText("calendar.feed.name");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kordis//Agenda//NL",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(name)}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];
  if (feed.kind === "person") {
    const shifts = feed.shifts ?? [];
    // A job with shifts is its shifts; a job without stays one event over whole days.
    const withShifts = new Set(shifts.map((s) => s.bookingId).filter(Boolean));
    for (const s of shifts) {
      const url = s.bookingId ? `${origin}${feedPaths.job.replace(":id", s.bookingId)}` : null;
      const description = [
        s.employee ? feedText("calendar.feed.staffShift", { shift: s.shift, role: s.role }) : feedText("calendar.feed.shift", { shift: s.shift, role: s.role, orgName: s.orgName }),
        feedText("calendar.feed.status", { status: feedText(`status.shift.${s.state}`) }),
        url ? feedText("calendar.feed.openJob", { url }) : null,
      ].filter(Boolean).join("\n");
      event(lines, {
        id: s.id, startsAt: s.startsAt, endsAt: s.endsAt, summary: `${s.projectName}, ${s.shift}`, location: s.location, description, url,
        status: s.state === "confirmed" ? "CONFIRMED" : "TENTATIVE",
      }, now);
    }
    for (const e of feed.events) {
      if (withShifts.has(e.id)) continue;
      const url = e.ownJob ? `${origin}${feedPaths.job.replace(":id", e.id)}` : null;
      const description = [feedText("calendar.feed.job", { orgName: e.orgName }), url ? feedText("calendar.feed.openJob", { url }) : null]
        .filter(Boolean)
        .join("\n");
      event(lines, { id: e.id, startsOn: e.startsOn, endsOn: e.endsOn, summary: e.title, location: e.location, description, url }, now);
    }
  } else {
    for (const e of feed.events) {
      const url = `${origin}${feedPaths.project.replace(":id", e.projectId)}`;
      event(
        lines,
        {
          id: e.id,
          startsOn: e.startsOn,
          endsOn: e.endsOn,
          summary: e.roles ? `${e.roles}: ${e.name}` : e.name,
          location: e.location,
          description: feedText("calendar.feed.openProject", { url }),
          url,
        },
        now,
      );
    }
  }
  lines.push("END:VCALENDAR");
  return `${lines.map(fold).join("\r\n")}\r\n`;
}
