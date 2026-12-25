import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { calendarFile, escapeText, feedPaths, fold } from "./ical.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const NOW = new Date("2026-12-24T10:00:00Z");
const lines = (file: string) => file.split("\r\n");

describe("the calendar file (H6, 3.4)", () => {
  it("a job is one event over whole days, with the project, the place and the company, and a link to the job", () => {
    const file = calendarFile(
      { kind: "person", events: [{ id: "b1", title: "Festival", location: "Mecc, Maastricht", orgName: "Stagelight BV", startsOn: "2027-03-09", endsOn: "2027-03-11", ownJob: true }] },
      ORIGIN,
      NOW,
    );
    expect(file.endsWith("\r\n")).toBe(true);
    const all = lines(file);
    expect(all[0]).toBe("BEGIN:VCALENDAR");
    expect(all).toContain("X-WR-CALNAME:Kordis");
    expect(all).toContain("UID:b1@kordis");
    expect(all).toContain("DTSTART;VALUE=DATE:20270309");
    // The end of a whole-day event is not included: the day after the last day.
    expect(all).toContain("DTEND;VALUE=DATE:20270312");
    expect(all).toContain("SUMMARY:Festival");
    expect(all).toContain("LOCATION:Mecc\\, Maastricht");
    expect(all).toContain("DTSTAMP:20261224T100000Z");
    expect(file.replace(/\r\n /g, "")).toContain("DESCRIPTION:Klus voor Stagelight BV.\\nBekijk de klus in Kordis: https://kordis-iota.vercel.app/klussen/b1");
    expect(file).not.toMatch(/€|cents|tarief|dossier/i);
  });

  it("a job as an employee has no link, because there is no page for it", () => {
    const file = calendarFile(
      { kind: "person", events: [{ id: "b2", title: "Beurs", location: null, orgName: "Expo Events", startsOn: "2027-01-31", endsOn: "2027-01-31", ownJob: false }] },
      ORIGIN,
      NOW,
    );
    expect(file).not.toContain("URL:");
    expect(file).not.toContain("LOCATION:");
    expect(lines(file)).toContain("DTEND;VALUE=DATE:20270201");
  });

  it("a project: per person his roles and his name, named after the project", () => {
    const file = calendarFile(
      { kind: "project", name: "Festival; dag 1", events: [{ id: "b3", name: "Mark de Wit", roles: "Licht, Rigger", location: null, startsOn: "2027-03-09", endsOn: "2027-03-10", projectId: "p1" }] },
      ORIGIN,
      NOW,
    );
    expect(lines(file)).toContain("X-WR-CALNAME:Festival\\; dag 1");
    expect(lines(file)).toContain("SUMMARY:Licht\\, Rigger: Mark de Wit");
    expect(lines(file)).toContain("URL:https://kordis-iota.vercel.app/projecten/p1");
  });

  it("an empty calendar is still a calendar", () => {
    const file = calendarFile({ kind: "person", events: [] }, ORIGIN, NOW);
    expect(file).toContain("BEGIN:VCALENDAR");
    expect(file).not.toContain("BEGIN:VEVENT");
  });

  it("escapes and folds as RFC 5545 asks, without splitting a character", () => {
    expect(escapeText("a\\b;c,d\ne")).toBe("a\\\\b\\;c\\,d\\ne");
    const long = `SUMMARY:${"é".repeat(60)}`;
    const folded = fold(long);
    for (const line of folded.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, "")).toBe(long);
    expect(fold("SUMMARY:kort")).toBe("SUMMARY:kort");
  });

  it("the links are the routes of the app", () => {
    expect(routes.job.path).toBe(feedPaths.job);
    expect(routes.project.path).toBe(feedPaths.project);
  });
});

describe("the shifts in the calendar file (P.10)", () => {
  const job = { id: "b1", title: "Festival", location: null, orgName: "Stagelight BV", startsOn: "2027-03-09", endsOn: "2027-03-11", ownJob: true };
  const shift = {
    id: "a1", bookingId: "b1", shift: "Opbouw", projectName: "Festival", role: "Rigger", orgName: "Stagelight BV", employee: false,
    location: null, startsAt: "2027-03-09T07:00:00Z", endsAt: "2027-03-09T16:00:00Z", state: "unconfirmed" as const,
  };

  it("a job with shifts is its shifts, each with its times and its state", () => {
    const file = calendarFile({ kind: "person", events: [job], shifts: [shift, { ...shift, id: "a2", state: "confirmed" as const }] }, ORIGIN, NOW);
    const all = lines(file);
    expect(all).not.toContain("UID:b1@kordis");
    expect(all).toContain("UID:a1@kordis");
    expect(all).toContain("DTSTART:20270309T070000Z");
    expect(all).toContain("DTEND:20270309T160000Z");
    expect(all).toContain("STATUS:TENTATIVE");
    expect(all).toContain("STATUS:CONFIRMED");
    expect(all).toContain("SUMMARY:Festival\\, Opbouw");
    expect(file.replace(/\r\n /g, "")).toContain("Opbouw als Rigger. Klus voor Stagelight BV.\\nStand: Nog niet bevestigd.");
  });

  it("an employee's shift has no company and no link", () => {
    const file = calendarFile({ kind: "person", events: [], shifts: [{ ...shift, bookingId: null, employee: true }] }, ORIGIN, NOW);
    expect(file.replace(/\r\n /g, "")).toContain("DESCRIPTION:Opbouw als Rigger.\\nStand: Nog niet bevestigd.");
    expect(file).not.toContain("URL:");
  });
});
