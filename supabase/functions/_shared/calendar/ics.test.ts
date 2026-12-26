import { describe, expect, it } from "vitest";
import { type Busy, busyTimes, isKordisUid, MAX_BUSY, unfold } from "./ics.ts";

// Thursday 7 January 2027, 10:00 in Amsterdam (winter time, UTC+1).
const NOW = new Date("2027-01-07T09:00:00Z");

function cal(...events: string[]): string {
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Test//Agenda//NL", ...events, "END:VCALENDAR"].join("\r\n");
}

function event(lines: string[], uid = `${Math.random().toString(36).slice(2)}@test`): string {
  return ["BEGIN:VEVENT", `UID:${uid}`, "SUMMARY:Tandarts", "LOCATION:Utrecht", "DESCRIPTION:Geheim", ...lines, "END:VEVENT"].join("\r\n");
}

const starts = (busy: Busy[]) => busy.map((b) => b.startsAt);

/** What calendar_busy_valid (0070) asks of every time. */
function valid(b: Busy): boolean {
  const s = Date.parse(b.startsAt);
  const e = Date.parse(b.endsAt);
  if (!(e > s) || e > s + 366 * 86_400_000) return false;
  if (!b.allDay) return true;
  const time = (ms: number) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Amsterdam", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(ms));
  return time(s) === "00:00" && time(e) === "00:00";
}

describe("unfold", () => {
  it("joins folded lines and drops empty ones", () => {
    expect(unfold("BEGIN:VCALENDAR\r\nDESCRIPTION:een\r\n  lange\r\n\t regel\r\n\r\nEND:VCALENDAR")).toEqual([
      "BEGIN:VCALENDAR",
      "DESCRIPTION:een lange regel",
      "END:VCALENDAR",
    ]);
  });
});

describe("busyTimes", () => {
  it("keeps only begin, end and whole day: no title, place or description", () => {
    const { busy, kordis } = busyTimes(cal(event(["DTSTART:20270110T090000Z", "DTEND:20270110T100000Z"])), NOW);
    expect(busy).toEqual([{ startsAt: "2027-01-10T09:00:00.000Z", endsAt: "2027-01-10T10:00:00.000Z", allDay: false }]);
    expect(Object.keys(busy[0] ?? {}).sort()).toEqual(["allDay", "endsAt", "startsAt"]);
    expect(JSON.stringify(busy)).not.toMatch(/Tandarts|Utrecht|Geheim|@test/);
    expect(kordis).toBe(false);
  });

  it("a weekly repeat with EXDATE: every Monday, without the one that was taken out", () => {
    const { busy } = busyTimes(
      cal(event([
        "DTSTART;TZID=Europe/Amsterdam:20261228T190000",
        "DTEND;TZID=Europe/Amsterdam:20261228T210000",
        "RRULE:FREQ=WEEKLY;BYDAY=MO;COUNT=6",
        "EXDATE;TZID=Europe/Amsterdam:20270118T190000",
      ])),
      NOW,
    );
    // 28-12 and 4-1 are before today; 11-1, 25-1 and 1-2 stay, 18-1 is taken out.
    expect(starts(busy)).toEqual(["2027-01-11T18:00:00.000Z", "2027-01-25T18:00:00.000Z", "2027-02-01T18:00:00.000Z"]);
    expect(busy.every((b) => b.endsAt === new Date(Date.parse(b.startsAt) + 7_200_000).toISOString())).toBe(true);
  });

  it("an all-day event over three days: every day from midnight to midnight in Amsterdam", () => {
    const { busy } = busyTimes(cal(event(["DTSTART;VALUE=DATE:20270312", "DTEND;VALUE=DATE:20270315"])), NOW);
    expect(busy).toEqual([
      { startsAt: "2027-03-11T23:00:00.000Z", endsAt: "2027-03-12T23:00:00.000Z", allDay: true },
      { startsAt: "2027-03-12T23:00:00.000Z", endsAt: "2027-03-13T23:00:00.000Z", allDay: true },
      { startsAt: "2027-03-13T23:00:00.000Z", endsAt: "2027-03-14T23:00:00.000Z", allDay: true },
    ]);
    expect(busy.every(valid)).toBe(true);
  });

  it("an all-day event over the change to summer time stays at Amsterdam midnights", () => {
    const { busy } = busyTimes(cal(event(["DTSTART;VALUE=DATE:20270327", "DTEND;VALUE=DATE:20270329"])), NOW);
    expect(busy).toEqual([
      { startsAt: "2027-03-26T23:00:00.000Z", endsAt: "2027-03-27T23:00:00.000Z", allDay: true },
      { startsAt: "2027-03-27T23:00:00.000Z", endsAt: "2027-03-28T22:00:00.000Z", allDay: true },
    ]);
    expect(busy.every(valid)).toBe(true);
  });

  it("an all-day event without an end is one day", () => {
    const { busy } = busyTimes(cal(event(["DTSTART;VALUE=DATE:20270201"])), NOW);
    expect(busy).toEqual([{ startsAt: "2027-01-31T23:00:00.000Z", endsAt: "2027-02-01T23:00:00.000Z", allDay: true }]);
  });

  it("an event with a TZID: New York time to UTC, also with its VTIMEZONE beside it", () => {
    const { busy } = busyTimes(
      cal(
        ["BEGIN:VTIMEZONE", "TZID:America/New_York", "END:VTIMEZONE"].join("\r\n"),
        event(["DTSTART;TZID=America/New_York:20270705T090000", "DTEND;TZID=America/New_York:20270705T170000"]),
      ),
      NOW,
    );
    expect(busy).toEqual([{ startsAt: "2027-07-05T13:00:00.000Z", endsAt: "2027-07-05T21:00:00.000Z", allDay: false }]);
  });

  it("a TZID by an Outlook name, and one with only its own VTIMEZONE", () => {
    const outlook = busyTimes(cal(event(["DTSTART;TZID=W. Europe Standard Time:20270705T090000", "DTEND;TZID=W. Europe Standard Time:20270705T100000"])), NOW);
    expect(starts(outlook.busy)).toEqual(["2027-07-05T07:00:00.000Z"]);

    const zone = [
      "BEGIN:VTIMEZONE",
      "TZID:(UTC+01:00) Amsterdam\\, Berlijn",
      "BEGIN:STANDARD",
      "DTSTART:16010101T030000",
      "TZOFFSETFROM:+0200",
      "TZOFFSETTO:+0100",
      "RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=10",
      "END:STANDARD",
      "BEGIN:DAYLIGHT",
      "DTSTART:16010101T020000",
      "TZOFFSETFROM:+0100",
      "TZOFFSETTO:+0200",
      "RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=3",
      "END:DAYLIGHT",
      "END:VTIMEZONE",
    ].join("\r\n");
    const own = busyTimes(
      cal(
        zone,
        event(['DTSTART;TZID="(UTC+01:00) Amsterdam\\, Berlijn":20270705T090000', 'DTEND;TZID="(UTC+01:00) Amsterdam\\, Berlijn":20270705T100000']),
        event(['DTSTART;TZID="(UTC+01:00) Amsterdam\\, Berlijn":20270201T090000', 'DTEND;TZID="(UTC+01:00) Amsterdam\\, Berlijn":20270201T100000']),
      ),
      NOW,
    );
    expect(starts(own.busy)).toEqual(["2027-02-01T08:00:00.000Z", "2027-07-05T07:00:00.000Z"]);
  });

  it("a time without a zone counts as Amsterdam time", () => {
    const { busy } = busyTimes(cal(event(["DTSTART:20270705T090000", "DTEND:20270705T100000"])), NOW);
    expect(starts(busy)).toEqual(["2027-07-05T07:00:00.000Z"]);
  });

  it("DURATION instead of DTEND", () => {
    const { busy } = busyTimes(cal(event(["DTSTART:20270110T090000Z", "DURATION:PT1H30M"])), NOW);
    expect(busy[0]?.endsAt).toBe("2027-01-10T10:30:00.000Z");
  });

  it("a cancelled and a free event do not count, Outlook's free neither; an event without end time neither", () => {
    const { busy } = busyTimes(
      cal(
        event(["DTSTART:20270110T090000Z", "DTEND:20270110T100000Z", "STATUS:CANCELLED"]),
        event(["DTSTART:20270111T090000Z", "DTEND:20270111T100000Z", "TRANSP:TRANSPARENT"]),
        event(["DTSTART:20270112T090000Z", "DTEND:20270112T100000Z", "X-MICROSOFT-CDO-BUSYSTATUS:FREE"]),
        event(["DTSTART:20270113T090000Z"]),
        event(["DTSTART:20270114T090000Z", "DTEND:20270114T100000Z", "TRANSP:OPAQUE", "STATUS:CONFIRMED"]),
      ),
      NOW,
    );
    expect(starts(busy)).toEqual(["2027-01-14T09:00:00.000Z"]);
  });

  it("skips the events of Kordis's own agendalink by their UID, and knows the file of Kordis itself", () => {
    expect(isKordisUid("b1-2027-03-09@kordis")).toBe(true);
    expect(isKordisUid("abc@google.com")).toBe(false);
    const mixed = busyTimes(
      cal(
        event(["DTSTART:20270110T090000Z", "DTEND:20270110T100000Z"], "shift-123@kordis"),
        event(["DTSTART:20270111T090000Z", "DTEND:20270111T100000Z"], "eigen@icloud.com"),
      ),
      NOW,
    );
    expect(starts(mixed.busy)).toEqual(["2027-01-11T09:00:00.000Z"]);
    const own = busyTimes(cal().replace("-//Test//Agenda//NL", "-//Kordis//Agenda//NL"), NOW);
    expect(own.kordis).toBe(true);
  });

  it("a moved time of a repeat: the old time goes, the new one counts; a cancelled one is just gone", () => {
    const uid = "standup@test";
    const { busy } = busyTimes(
      cal(
        event(["DTSTART:20270111T080000Z", "DTEND:20270111T083000Z", "RRULE:FREQ=DAILY;COUNT=4"], uid),
        event(["RECURRENCE-ID:20270112T080000Z", "DTSTART:20270112T130000Z", "DTEND:20270112T133000Z"], uid),
        event(["RECURRENCE-ID:20270113T080000Z", "DTSTART:20270113T080000Z", "DTEND:20270113T083000Z", "STATUS:CANCELLED"], uid),
      ),
      NOW,
    );
    expect(starts(busy)).toEqual(["2027-01-11T08:00:00.000Z", "2027-01-12T13:00:00.000Z", "2027-01-14T08:00:00.000Z"]);
  });

  it("works repeats out from the start, but keeps only from today until a year ahead", () => {
    const { busy } = busyTimes(cal(event(["DTSTART;VALUE=DATE:20200101", "RRULE:FREQ=YEARLY"])), NOW);
    expect(busy).toEqual([{ startsAt: "2027-12-31T23:00:00.000Z", endsAt: "2028-01-01T23:00:00.000Z", allDay: true }]);

    const daily = busyTimes(cal(event(["DTSTART:20250101T090000Z", "DTEND:20250101T100000Z", "RRULE:FREQ=DAILY"])), NOW);
    expect(daily.busy[0]?.startsAt).toBe("2027-01-07T09:00:00.000Z");
    expect(daily.busy.at(-1)?.startsAt).toBe("2028-01-06T09:00:00.000Z");
    expect(daily.busy).toHaveLength(365);
  });

  it("COUNT counts the times before today too", () => {
    const { busy } = busyTimes(cal(event(["DTSTART:20270101T090000Z", "DTEND:20270101T100000Z", "RRULE:FREQ=DAILY;COUNT=10"])), NOW);
    expect(busy).toHaveLength(4);
    expect(busy.at(-1)?.startsAt).toBe("2027-01-10T09:00:00.000Z");
  });

  it("UNTIL, INTERVAL and BYDAY with more days", () => {
    const { busy } = busyTimes(
      cal(event(["DTSTART:20270111T090000Z", "DTEND:20270111T100000Z", "RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270210T235959Z"])),
      NOW,
    );
    expect(starts(busy).map((s) => s.slice(0, 10))).toEqual(["2027-01-11", "2027-01-13", "2027-01-25", "2027-01-27", "2027-02-08", "2027-02-10"]);
  });

  it("MONTHLY on the second Tuesday and on the last day, YEARLY in a month", () => {
    const second = busyTimes(cal(event(["DTSTART:20270112T090000Z", "DTEND:20270112T100000Z", "RRULE:FREQ=MONTHLY;BYDAY=2TU;COUNT=3"])), NOW);
    expect(starts(second.busy).map((s) => s.slice(0, 10))).toEqual(["2027-01-12", "2027-02-09", "2027-03-09"]);

    const last = busyTimes(cal(event(["DTSTART;VALUE=DATE:20270131", "RRULE:FREQ=MONTHLY;BYMONTHDAY=-1;COUNT=3"])), NOW);
    expect(last.busy.map((b) => b.startsAt)).toEqual(["2027-01-30T23:00:00.000Z", "2027-02-27T23:00:00.000Z", "2027-03-30T22:00:00.000Z"]);

    const yearly = busyTimes(cal(event(["DTSTART;VALUE=DATE:20260601", "RRULE:FREQ=YEARLY;BYMONTH=6;BYDAY=1MO"])), NOW);
    expect(yearly.busy.map((b) => b.startsAt)).toEqual(["2027-06-06T22:00:00.000Z"]);
  });

  it("a monthly repeat on the 31st skips the shorter months", () => {
    const { busy } = busyTimes(cal(event(["DTSTART;VALUE=DATE:20270131", "RRULE:FREQ=MONTHLY;COUNT=3"])), NOW);
    expect(busy.map((b) => b.startsAt.slice(0, 10))).toEqual(["2027-01-30", "2027-03-30", "2027-05-30"]);
  });

  it("an event that began before today counts from today, clipped to the window", () => {
    const { busy } = busyTimes(cal(event(["DTSTART:20270101T090000Z", "DTEND:20270301T090000Z"])), NOW);
    expect(busy).toEqual([{ startsAt: "2027-01-06T23:00:00.000Z", endsAt: "2027-03-01T09:00:00.000Z", allDay: false }]);
  });

  it("at most 5000 times, the earliest first, all valid", () => {
    const many = Array.from({ length: 30 }, (_, i) =>
      event([`DTSTART:20270108T${String(i % 24).padStart(2, "0")}0000Z`, `DTEND:20270108T${String(i % 24).padStart(2, "0")}3000Z`, `RRULE:FREQ=DAILY;INTERVAL=${1 + Math.floor(i / 24)}`]),
    );
    const { busy } = busyTimes(cal(...many), NOW);
    expect(busy).toHaveLength(MAX_BUSY);
    expect([...busy].sort((a, b) => a.startsAt.localeCompare(b.startsAt))).toEqual(busy);
    expect(busy.every(valid)).toBe(true);
  });

  it("a file with rubbish in it gives what it can, and nothing for an empty calendar", () => {
    expect(busyTimes(cal(), NOW).busy).toEqual([]);
    const { busy } = busyTimes(cal(event(["DTSTART:nonsense", "DTEND:20270110T100000Z"]), event(["DTSTART:20270110T090000Z", "DTEND:20270110T100000Z", "RRULE:FREQ=SECONDLY"])), NOW);
    expect(starts(busy)).toEqual(["2027-01-10T09:00:00.000Z"]);
  });
});
