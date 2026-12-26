import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { type ReviewMailRow, reviewPaths } from "../_shared/mail/reviewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, MAX_REVIEWS_PER_HOUR, type ReviewResult, makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const BOOKING = "11111111-1111-4111-8111-111111111111";
const NOTE = "Kwam steeds te laat bij de opbouw";
const answers = { result: "good", times: "not_good", contact: "could_be_better", preparation: "unknown" };

const readableRow: ReviewMailRow = {
  notification_id: "n-1", kind: "review_readable", profile_id: "z-1", to_email: "sven@rigging.nl", booking_id: BOOKING,
  name: "Podium BV", project_name: "Zomerfestival", until: "2027-01-09", bundle_ids: ["n-1"],
};

function setup(options: { result?: Partial<ReviewResult>; rows?: ReviewMailRow[]; failSend?: boolean; user?: boolean; limited?: boolean } = {}) {
  const mails: Mail[] = [];
  const marked: string[] = [];
  const asked: string[][] = [];
  const calls: unknown[] = [];
  const result: ReviewResult = { code: "ok", reviewId: "r-1", readable: true, notificationIds: ["n-1"], ...options.result };
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "anna-1", email: "anna@podium.nl" }),
    hit: async () => !options.limited,
    send: async (mail) => {
      mails.push(mail);
      return { sent: !options.failSend };
    },
    reviewRows: async (ids) => {
      asked.push(ids);
      return options.rows ?? [readableRow];
    },
    markMailed: async (id) => void marked.push(id),
    origins: [ORIGIN],
    now: () => new Date("2026-12-26T10:00:00Z"),
  };
  const handle = makeHandle(async (actor, input) => {
    calls.push({ actor, input });
    return result;
  });
  return { deps, mails, marked, asked, calls, handle };
}

const request = (body: unknown) =>
  new Request("https://f/submit-review", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("submit-review", () => {
  it("sends as the session user, and mails the other side that it is readable, without what anyone chose or wrote", async () => {
    const { deps, mails, marked, asked, calls, handle } = setup();
    const res = await handle(request({ bookingId: BOOKING, answers, note: `  ${NOTE}  ` }), deps);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, data: { readable: true, mailed: 1 } });
    expect(calls).toEqual([{ actor: "anna-1", input: { bookingId: BOOKING, answers, note: NOTE } }]);
    expect(asked).toEqual([["n-1"]]);
    expect(mails).toHaveLength(1);
    const mail = mails[0]!;
    expect(mail.kind).toBe("review.readable");
    expect(mail.group).toBe("planning");
    expect(mail.subject).toBe("De terugblik van Podium BV bij Zomerfestival is te lezen");
    expect(mail.text).toContain(`${ORIGIN}/terugblik/${BOOKING}`);
    const all = `${mail.subject} ${mail.text} ${mail.html}`;
    expect(all).not.toMatch(/te laat|opbouw|Goed|Kon beter|Niet goed|Weet ik niet/);
    expect(all).not.toMatch(/€|tarief|uitkomst|dossier/i);
    expect(marked).toEqual(["n-1"]);
  });

  it("without the other side yet: readable false and no mail", async () => {
    const { deps, mails, asked, handle } = setup({ result: { readable: false, notificationIds: [] } });
    expect(await (await handle(request({ bookingId: BOOKING, answers }), deps)).json()).toEqual({
      ok: true, data: { readable: false, mailed: 0 },
    });
    expect(asked).toEqual([]);
    expect(mails).toHaveLength(0);
  });

  it("more readable within the hour is readableMany to /terugblik, and marks each it stands for", async () => {
    const { deps, mails, marked, handle } = setup({ rows: [{ ...readableRow, bundle_ids: ["n-0", "n-1"] }] });
    await handle(request({ bookingId: BOOKING, answers }), deps);
    expect(mails[0]!.kind).toBe("review.readableMany");
    expect(mails[0]!.subject).toBe("Er zijn 2 terugblikken te lezen");
    expect(mails[0]!.text).toContain(`${ORIGIN}/terugblik\n`);
    expect(marked).toEqual(["n-0", "n-1"]);
  });

  it("a mail that does not go stops nothing and is not marked", async () => {
    const { deps, marked, handle } = setup({ failSend: true });
    const res = await handle(request({ bookingId: BOOKING, answers }), deps);
    expect(await res.json()).toEqual({ ok: true, data: { readable: true, mailed: 0 } });
    expect(marked).toEqual([]);
  });

  it.each([
    ["not_allowed", 404, { code: "not_found" }],
    ["invalid", 400, { code: "invalid_input" }],
    ["closed", 409, { code: "locked", reason: "closed" }],
    ["not_yet", 409, { code: "conflict", reason: "not_yet" }],
    ["no_review", 409, { code: "conflict", reason: "no_review" }],
    ["already", 409, { code: "conflict", reason: "already" }],
  ])("the code %s of the database", async (code, status, error) => {
    const { deps, mails, handle } = setup({ result: { code, notificationIds: undefined } });
    const res = await handle(request({ bookingId: BOOKING, answers }), deps);
    expect(res.status).toBe(status);
    expect((await res.json()).error).toEqual(error);
    expect(mails).toHaveLength(0);
  });

  it("checks the input before the database: four parts, a choice in words, a note of at most 1000", async () => {
    const { deps, calls, handle } = setup();
    for (const body of [
      { bookingId: "nope", answers },
      { bookingId: BOOKING, answers: { result: "good", times: "good", contact: "good" } },
      { bookingId: BOOKING, answers: { ...answers, result: "great" } },
      { bookingId: BOOKING, answers: { ...answers, score: "good" } },
      { bookingId: BOOKING, answers, note: "x".repeat(1001) },
    ]) {
      expect((await handle(request(body), deps)).status).toBe(400);
    }
    expect(calls).toEqual([]);
  });

  it("without a session not_found, and the limit per hour", async () => {
    const none = setup({ user: false });
    expect((await none.handle(request({ bookingId: BOOKING, answers }), none.deps)).status).toBe(404);
    const limited = setup({ limited: true });
    expect((await limited.handle(request({ bookingId: BOOKING, answers }), limited.deps)).status).toBe(429);
    expect(none.calls).toEqual([]);
    expect(limited.calls).toEqual([]);
    expect(MAX_REVIEWS_PER_HOUR).toBeGreaterThan(0);
  });

  it("the addresses are equal to the register", () => {
    expect(routes.reviews.path).toBe(reviewPaths.reviews);
    expect(routes.review.path).toBe(`${reviewPaths.review}:id`);
  });
});
