// The edge functions that keep a sent inquiry of a project workable, and choosing a name of a supplier (U.9,
// DATABASE 16.9, TEKSTEN-MAILS 8c), with a pretend database.
import { describe, expect, it } from "vitest";
import { handle as addPlaces } from "../add-ask-places/handle.ts";
import { handle as addRecipients } from "../add-ask-recipients/handle.ts";
import { makeHandle as chooseName } from "../choose-crew-name/handle.ts";
import { handle as decideTerms } from "../decide-ask-terms/handle.ts";
import { handle as removeRecipient } from "../remove-ask-recipient/handle.ts";
import { handle as updateMessage } from "../update-ask-message/handle.ts";
import { handle as updateRecipient } from "../update-ask-recipient/handle.ts";
import type { Mail } from "./mail/send.ts";
import { tokenHash } from "./token.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const INQUIRY = "11111111-1111-4111-8111-111111111111";
const RC1 = "44444444-4444-4444-8444-444444444444";
const RC2 = "55555555-5555-4555-8555-555555555555";
const CONN1 = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const CONN2 = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const ITEM1 = "66666666-6666-4666-8666-666666666666";
const ITEM2 = "88888888-8888-4888-8888-888888888888";
const SHIFT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const ROLE = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const ASSIGNMENT = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const show = { name: "Show", day: "2027-03-04", start: "18:00", end: "23:30", nextDay: false };
const noPrice = /€|euro|tarief|toeslag|prijs|\d+,\d{2}/i;

function base(user = true) {
  const mails: Mail[] = [];
  let n = 0;
  return {
    mails,
    deps: {
      getUser: async () => (user ? { id: "planner-1", email: "petra@podium.nl" } : null),
      hit: async () => true,
      origins: [ORIGIN],
      now: () => new Date("2026-12-27T10:00:00Z"),
      send: async (mail: Mail) => (mails.push(mail), { sent: true }),
      newToken: () => `link-token-nummer-${String(++n).padStart(4, "0")}-abcdef`,
    },
  };
}
const post = (body: unknown) =>
  new Request("https://f/x", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });
const changedOk = {
  code: "ok", changed: true, inquiryId: INQUIRY, added: 1, removed: 0, addedLines: [show], email: "sven@rigging.nl",
  orgName: "Podium Noord", projectName: "Zomerfestival", feedbackBy: "2027-02-20",
};

describe("update-ask-recipient", () => {
  it("a shift that comes: mail.ask.changed with only the new shift, to his inquiry in the app, no price", async () => {
    const { deps, mails } = base();
    let got: unknown = null;
    const res = await updateRecipient(post({ recipientId: RC1, items: [ITEM1, ITEM2] }), {
      ...deps, update: async (_a, rc, items) => ((got = { rc, items }), changedOk),
    });
    expect(await res.json()).toEqual({ ok: true, data: { changed: true, added: 1, removed: 0, again: 0, mailed: 1 } });
    expect(got).toEqual({ rc: RC1, items: [ITEM1, ITEM2] });
    expect(mails).toHaveLength(1);
    expect(mails[0]!.kind).toBe("ask.changed");
    expect(mails[0]!.to).toBe("sven@rigging.nl");
    expect(mails[0]!.text).toContain(`${ORIGIN}/mijn-uitvragen/${INQUIRY}`);
    expect(mails[0]!.text).toContain("Show");
    expect(mails[0]!.text).not.toMatch(noPrice);
  });

  it("a shift that only goes, or nothing changed: no mail", async () => {
    const { deps, mails } = base();
    const res = await updateRecipient(post({ recipientId: RC1, items: [ITEM1] }), {
      ...deps, update: async () => ({ ...changedOk, added: 0, removed: 1, addedLines: [] }),
    });
    expect(await res.json()).toEqual({ ok: true, data: { changed: true, added: 0, removed: 1, again: 0, mailed: 0 } });
    await updateRecipient(post({ recipientId: RC1, items: [ITEM1] }), { ...deps, update: async () => ({ code: "ok", changed: false }) });
    expect(mails).toHaveLength(0);
  });

  it("Opnieuw vragen: mail.ask.again with only the shifts asked again, and the new date goes to the database", async () => {
    const { deps, mails } = base();
    let got: unknown = null;
    const res = await updateRecipient(post({ recipientId: RC1, items: [ITEM1, ITEM2], again: [ITEM2], feedbackBy: "2027-02-25" }), {
      ...deps,
      update: async (_a, _rc, _items, again, date) => (
        (got = { again, date }), { ...changedOk, added: 0, again: 1, againLines: [show], feedbackBy: "2027-02-25" }
      ),
    });
    expect(await res.json()).toEqual({ ok: true, data: { changed: true, added: 0, removed: 0, again: 1, mailed: 1 } });
    expect(got).toEqual({ again: [ITEM2], date: "2027-02-25" });
    expect(mails.map((m) => m.kind)).toEqual(["ask.again"]);
    expect(mails[0]!.text).toContain("opnieuw");
    expect(mails[0]!.text).toContain("Show");
    expect(mails[0]!.text).not.toMatch(noPrice);
    const bad = await updateRecipient(post({ recipientId: RC1, items: [ITEM1], feedbackBy: "morgen" }), { ...deps, update: async () => changedOk });
    expect(await bad.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "deadline" } });
  });

  it("a shift with a job, no shifts at all, or not his: the reason of the database", async () => {
    const { deps } = base();
    const job = await updateRecipient(post({ recipientId: RC1, items: [ITEM1] }), { ...deps, update: async () => ({ code: "conflict", reason: "job" }) });
    expect(await job.json()).toEqual({ ok: false, error: { code: "conflict", reason: "job" } });
    const none = await updateRecipient(post({ recipientId: RC1, items: [] }), { ...deps, update: async () => changedOk });
    expect(await none.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "items" } });
    const other = await updateRecipient(post({ recipientId: RC1, items: [ITEM1] }), { ...deps, update: async () => ({ code: "not_found" }) });
    expect(other.status).toBe(404);
    const nobody = await updateRecipient(post({ recipientId: RC1, items: [ITEM1] }), { ...base(false).deps, update: async () => changedOk });
    expect(nobody.status).toBe(404);
  });
});

describe("remove-ask-recipient", () => {
  it("he hears it in mail.ask.removed, without a button; a job he has is counted", async () => {
    const { deps, mails } = base();
    const res = await removeRecipient(post({ recipientId: RC1 }), {
      ...deps, remove: async () => ({ code: "ok", jobs: 1, email: "sven@rigging.nl", orgName: "Podium Noord", projectName: "Zomerfestival" }),
    });
    expect(await res.json()).toEqual({ ok: true, data: { jobs: 1, mailed: 1 } });
    expect(mails[0]!.kind).toBe("ask.removed");
    expect(mails[0]!.text).not.toContain(ORIGIN);
    expect(mails[0]!.subject).toContain("Zomerfestival");
  });

  it("someone already out is not found", async () => {
    const { deps, mails } = base();
    const res = await removeRecipient(post({ recipientId: RC1 }), { ...deps, remove: async () => ({ code: "not_found" }) });
    expect(res.status).toBe(404);
    expect(mails).toHaveLength(0);
  });
});

describe("add-ask-recipients", () => {
  it("each his own link with mail.ask.new and his shifts; the database gets only the hash; who has a job is passed", async () => {
    const { deps, mails } = base();
    let tokens: Record<string, string> = {};
    const res = await addRecipients(post({
      inquiryId: INQUIRY,
      people: [{ connectionId: CONN1, items: [ITEM1] }, { connectionId: CONN2, items: [ITEM2] }],
    }), {
      ...deps,
      add: async (_a, _i, _p, t) => ((tokens = t), {
        code: "ok", orgName: "Podium Noord", senderName: "Petra Jansen", feedbackBy: "2027-02-20",
        recipients: [{ recipientId: RC1, connectionId: CONN1, email: "sven@rigging.nl" }],
        passed: [{ connectionId: CONN2, reason: "job" }],
      }),
      recipientLines: async () => [
        { recipient_id: RC1, project_name: "Zomerfestival", first_day: "2027-03-04", last_day: "2027-03-04", shifts: [show] },
      ],
    });
    expect(await res.json()).toEqual({ ok: true, data: { added: 1, passed: [CONN2], mailed: 1 } });
    expect(tokens[CONN1]).toBe(await tokenHash("link-token-nummer-0001-abcdef"));
    expect(Object.values(tokens).join()).not.toContain("link-token");
    expect(mails).toHaveLength(1);
    expect(mails[0]!.kind).toBe("ask.new");
    expect(mails[0]!.text).toContain(`${ORIGIN}/uitvraag/link-token-nummer-0001-abcdef`);
    expect(mails[0]!.text).not.toMatch(noPrice);
  });

  it("someone already asked: nobody gets it", async () => {
    const { deps, mails } = base();
    const res = await addRecipients(post({ inquiryId: INQUIRY, people: [{ connectionId: CONN1, items: [ITEM1] }] }), {
      ...deps, add: async () => ({ code: "conflict", reason: "already" }), recipientLines: async () => [],
    });
    expect(await res.json()).toEqual({ ok: false, error: { code: "conflict", reason: "already" } });
    expect(mails).toHaveLength(0);
    const empty = await addRecipients(post({ inquiryId: INQUIRY, people: [] }), {
      ...deps, add: async () => ({ code: "ok" }), recipientLines: async () => [],
    });
    expect(await empty.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "who" } });
  });
});

describe("add-ask-places", () => {
  it("only who was chosen hears it, with only the new shift", async () => {
    const { deps, mails } = base();
    let got: unknown = null;
    const res = await addPlaces(post({ inquiryId: INQUIRY, items: [{ shiftId: SHIFT, roleId: ROLE, slotCount: 2 }], recipientIds: [RC1, RC2] }), {
      ...deps,
      add: async (_a, _i, items, who) => ((got = { items, who }), {
        code: "ok", items: [ITEM2], addedLines: [show], orgName: "Podium Noord", projectName: "Zomerfestival", feedbackBy: "2027-02-20",
        recipients: [{ recipientId: RC1, email: "sven@rigging.nl" }, { recipientId: RC2, email: null }],
      }),
    });
    expect(await res.json()).toEqual({ ok: true, data: { items: 1, mailed: 1 } });
    expect(got).toEqual({ items: [{ shiftId: SHIFT, roleId: ROLE, slotCount: 2 }], who: [RC1, RC2] });
    expect(mails.map((m) => [m.kind, m.to])).toEqual([["ask.changed", "sven@rigging.nl"]]);
  });

  it("no places or too many on a line: invalid_input on the lines", async () => {
    const { deps } = base();
    const add = async () => ({ code: "ok" });
    expect(await (await addPlaces(post({ inquiryId: INQUIRY, items: [] }), { ...deps, add })).json())
      .toEqual({ ok: false, error: { code: "invalid_input", field: "items" } });
    expect(await (await addPlaces(post({ inquiryId: INQUIRY, items: [{ shiftId: SHIFT, roleId: ROLE, slotCount: 101 }] }), { ...deps, add })).json())
      .toEqual({ ok: false, error: { code: "invalid_input", field: "items" } });
  });
});

describe("update-ask-message", () => {
  it("the message and the day, no mail; a day in the past is the field deadline", async () => {
    const { deps, mails } = base();
    let got: unknown = null;
    const res = await updateMessage(post({ inquiryId: INQUIRY, message: "Verzamelen bij de poort", feedbackBy: "2027-02-22" }), {
      ...deps, update: async (_a, i, m, d) => ((got = { i, m, d }), { code: "ok", changed: true }),
    });
    expect(await res.json()).toEqual({ ok: true, data: { changed: true } });
    expect(got).toEqual({ i: INQUIRY, m: "Verzamelen bij de poort", d: "2027-02-22" });
    expect(mails).toHaveLength(0);
    const past = await updateMessage(post({ inquiryId: INQUIRY, feedbackBy: "2026-01-01" }), {
      ...deps, update: async () => ({ code: "invalid_input", field: "deadline" }),
    });
    expect(await past.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "deadline" } });
    const noDay = await updateMessage(post({ inquiryId: INQUIRY, message: "x" }), { ...deps, update: async () => ({ code: "ok" }) });
    expect(await noDay.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "deadline" } });
  });
});

describe("choose-crew-name", () => {
  const deps = () => {
    const { deps: d, mails } = base();
    return { mails, deps: { ...d, requestRows: async () => [], planningRows: async () => [], askRows: async () => [] } };
  };

  it("the name is on the place; nothing is mailed", async () => {
    const { deps: d, mails } = deps();
    const res = await chooseName(async () => ({ code: "ok", assignmentId: ASSIGNMENT, shiftId: SHIFT }))(post({ assignmentId: ASSIGNMENT }), d);
    expect(await res.json()).toEqual({ ok: true, data: { assignmentId: ASSIGNMENT, shiftId: SHIFT, mailed: 0 } });
    expect(mails).toHaveLength(0);
  });

  it("a full place, a name chosen twice, no name: the reason; a project lead: not found", async () => {
    const { deps: d } = deps();
    for (const reason of ["full", "decided", "no_name", "removed"]) {
      const res = await chooseName(async () => ({ code: "conflict", reason }))(post({ assignmentId: ASSIGNMENT }), d);
      expect(await res.json()).toEqual({ ok: false, error: { code: "conflict", reason } });
    }
    expect((await chooseName(async () => ({ code: "not_allowed" }))(post({ assignmentId: ASSIGNMENT }), d)).status).toBe(404);
    expect(await (await chooseName(async () => ({ code: "closed" }))(post({ assignmentId: ASSIGNMENT }), d)).json())
      .toEqual({ ok: false, error: { code: "locked" } });
  });
});

describe("decide-ask-terms (O.49a)", () => {
  it("passes Akkoord and Niet akkoord on for the signed-in planner, and mails nobody", async () => {
    const { deps, mails } = base();
    const got: unknown[] = [];
    const decide = async (actor: string, rc: string, accept: boolean) => (got.push([actor, rc, accept]), { code: "ok", count: 3 });
    expect(await (await decideTerms(post({ recipientId: RC1, accept: true }), { ...deps, decide })).json()).toEqual({ ok: true, data: { count: 3 } });
    await decideTerms(post({ recipientId: RC1, accept: false }), { ...deps, decide });
    expect(got).toEqual([["planner-1", RC1, true], ["planner-1", RC1, false]]);
    expect(mails).toHaveLength(0);
  });

  it("without an answer nothing is decided, and what was decided says so", async () => {
    const { deps } = base();
    let calls = 0;
    const decide = async () => ((calls += 1), { code: "conflict", reason: "decided" });
    expect(((await (await decideTerms(post({ recipientId: RC1 }), { ...deps, decide })).json()) as { ok: boolean }).ok).toBe(false);
    expect(calls).toBe(0);
    expect(await (await decideTerms(post({ recipientId: RC1, accept: true }), { ...deps, decide })).json()).toMatchObject({
      ok: false, error: { code: "conflict", reason: "decided" },
    });
  });
});
