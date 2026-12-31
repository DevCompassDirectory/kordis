// The edge functions of the inquiry of a project (U.3, J16, TEKSTEN-MAILS 8c), with a pretend database.
import { describe, expect, it } from "vitest";
import { handle as assign, type AssignedShifts } from "../assign-inquiry/handle.ts";
import { handle as close } from "../close-inquiry/handle.ts";
import { handle as remind } from "../remind-inquiry/handle.ts";
import { handle as respond } from "../respond-to-inquiry/handle.ts";
import { makeHandle as returnName } from "../return-crew-name/handle.ts";
import { handle as sendAsk, type RecipientLines, type Sent } from "../send-ask/handle.ts";
import { handle as reminders } from "../send-reminders/handle.ts";
import { makeHandle as setShare } from "../set-crew-share/handle.ts";
import { makeHandle as setVisible } from "../set-crew-visible/handle.ts";
import type { AskMailRow } from "./mail/askMails.ts";
import type { Mail } from "./mail/send.ts";
import { tokenHash } from "./token.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const INQUIRY = "11111111-1111-4111-8111-111111111111";
const RC1 = "44444444-4444-4444-8444-444444444444";
const RC2 = "55555555-5555-4555-8555-555555555555";
const PROJECT = "77777777-7777-4777-8777-777777777777";
const REQUEST = "99999999-9999-4999-8999-999999999999";
const RESPONSE = "22222222-2222-4222-8222-222222222222";
const ITEM = "66666666-6666-4666-8666-666666666666";
const SLOT = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const line = { name: "Opbouw", day: "2027-03-03", start: "08:00", end: "16:00", nextDay: false };
const noPrice = /€|euro|tarief|toeslag|prijs|\d+,\d{2}/i;

const askRow = (over: Partial<AskMailRow>): AskMailRow => ({
  notification_id: "n1", mail_kind: "ask.notThisTime", to_email: "kees@licht.nl", org_name: "Podium Noord", actor_name: "Petra Jansen",
  person_name: null, project_id: PROJECT, project_name: "Zomerfestival", inquiry_id: INQUIRY, crew_request_id: null,
  first_day: null, last_day: null, feedback_by: "2027-02-20", day: null, preferred: null, shifts: [line], ...over,
});

function base(user = true) {
  const mails: Mail[] = [];
  const marked: string[] = [];
  let n = 0;
  return {
    mails,
    marked,
    deps: {
      getUser: async () => (user ? { id: "planner-1", email: "petra@podium.nl" } : null),
      hit: async () => true,
      origins: [ORIGIN],
      now: () => new Date("2026-12-27T10:00:00Z"),
      send: async (mail: Mail) => (mails.push(mail), { sent: true }),
      markMailed: async (id: string) => void marked.push(id),
      newToken: () => `link-token-nummer-${String(++n).padStart(4, "0")}-abcdef`,
    },
  };
}
const post = (body: unknown) =>
  new Request("https://f/x", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("send-ask", () => {
  it("a link per zzp'er with his own shifts, and the supplier its request; the database gets only the hash", async () => {
    const { deps, mails, marked } = base();
    let hashes: Record<string, string> = {};
    const lines: RecipientLines[] = [
      { recipient_id: RC1, project_name: "Zomerfestival", first_day: "2027-03-03", last_day: "2027-03-04", shifts: [line] },
      { recipient_id: RC2, project_name: "Zomerfestival", first_day: "2027-03-04", last_day: "2027-03-04", shifts: [{ ...line, name: "Show", day: "2027-03-04" }] },
    ];
    const res = await sendAsk(post({ inquiryId: INQUIRY }), {
      ...deps,
      recipientIds: async () => [RC1, RC2],
      sendAsk: async (_actor, _id, tokens) => {
        hashes = tokens;
        return {
          code: "ok", orgName: "Podium Noord", senderName: "Petra Jansen", feedbackBy: "2027-02-20",
          recipients: [{ recipientId: RC1, email: "sven@rigging.nl" }, { recipientId: RC2, email: "anna@licht.nl" }],
          crewRequests: [{ requestId: REQUEST, notificationIds: ["c1"], askNames: true }],
        } satisfies Sent;
      },
      recipientLines: async () => lines,
      askRows: async (ids) => ids.map((id) => askRow({
        notification_id: id, mail_kind: "ask.supplierNew", to_email: "lev@crew.nl", org_name: "Podium Noord", crew_request_id: REQUEST,
        first_day: "2027-03-03", last_day: "2027-03-04", preferred: false, shifts: [],
      })),
    });
    expect(await res.json()).toEqual({ ok: true, data: { inquiryId: INQUIRY, merged: false, sent: 2, changed: 0, crewRequests: 1, mailed: 3 } });
    expect(hashes[RC1]).toBe(await tokenHash("link-token-nummer-0001-abcdef"));
    expect(mails.map((m) => [m.kind, m.to])).toEqual([
      ["ask.new", "sven@rigging.nl"], ["ask.new", "anna@licht.nl"], ["ask.supplierNew", "lev@crew.nl"],
    ]);
    expect(mails[0]!.text).toContain(`${ORIGIN}/uitvraag/link-token-nummer-0001-abcdef`);
    expect(mails[0]!.text).toContain("Opbouw");
    expect(mails[0]!.text).not.toContain("Show");
    expect(mails[0]!.text).not.toContain("anna@licht.nl");
    expect(mails[2]!.text).toContain(`${ORIGIN}/aanvragen/${REQUEST}`);
    expect(mails[2]!.text).toContain("Podium Noord vraagt of je de namen van je crew wilt delen.");
    expect(mails[0]!.text).not.toContain("namen van je crew");
    expect(marked).toEqual(["c1"]);
    for (const mail of mails) expect(`${mail.subject} ${mail.text}`).not.toMatch(noPrice);
  });

  it("into the open inquiry: a new person his link, who was asked the new shifts only, a supplier more places", async () => {
    const { deps, mails } = base();
    const OPEN = "33333333-3333-4333-8333-333333333333";
    const NEW_RC = "88888888-8888-4888-8888-888888888888";
    let asked = "";
    const res = await sendAsk(post({ inquiryId: INQUIRY }), {
      ...deps,
      recipientIds: async () => [RC1, RC2],
      sendAsk: async () => ({
        code: "ok", merged: true, inquiryId: OPEN, orgName: "Podium Noord", senderName: "Petra Jansen", feedbackBy: "2027-02-20",
        projectName: "Zomerfestival",
        recipients: [{ recipientId: NEW_RC, linkKey: RC2, email: "anna@licht.nl" }],
        changed: [{ recipientId: RC1, email: "sven@rigging.nl", addedLines: [{ ...line, name: "Show", day: "2027-03-04" }] }],
        crewRequests: [{ requestId: REQUEST, notificationIds: ["c2"], added: true, askNames: true }],
      } satisfies Sent),
      recipientLines: async (id) => ((asked = id), [
        { recipient_id: NEW_RC, project_name: "Zomerfestival", first_day: "2027-03-03", last_day: "2027-03-04", shifts: [line] },
      ]),
      askRows: async () => { throw new Error("no new request"); },
      requestRows: async (ids) => ids.map((id) => ({
        notification_id: id, kind: "crew_request_more", to_email: "lev@crew.nl", audience: "supplier", group: "crew",
        org_name: "Podium Noord", actor_name: "Petra Jansen", person_name: null, project_id: PROJECT, project_name: "Zomerfestival",
        crew_request_id: REQUEST, first_day: "2027-03-03", last_day: "2027-03-04", shifts: [],
      })),
    });
    const body = await res.json();
    expect(body.data).toMatchObject({ inquiryId: OPEN, merged: true, sent: 1, changed: 1 });
    expect(asked).toBe(OPEN);
    expect(mails.map((m) => [m.kind, m.to])).toEqual(expect.arrayContaining([
      ["ask.new", "anna@licht.nl"], ["ask.changed", "sven@rigging.nl"], ["crew.requestMore", "lev@crew.nl"],
    ]));
    // Asked to share names: the sentence goes with the mail for the places that came in his request (0133).
    expect(mails.find((m) => m.kind === "crew.requestMore")!.text).toContain("Podium Noord vraagt of je de namen van je crew wilt delen.");
    expect(mails.find((m) => m.kind === "ask.new")!.text).toContain(`${ORIGIN}/uitvraag/link-token-nummer-0002-abcdef`);
    const changed = mails.find((m) => m.kind === "ask.changed")!;
    expect(changed.text).toContain("Show");
    expect(changed.text).not.toContain("/uitvraag/link-token");
    for (const mail of mails) expect(`${mail.subject} ${mail.text}`).not.toMatch(noPrice);
  });

  it("the codes of the database come back, without a mail; without a session nothing", async () => {
    const { deps, mails } = base();
    const res = await sendAsk(post({ inquiryId: INQUIRY }), {
      ...deps, recipientIds: async () => [], sendAsk: async () => ({ code: "invalid_input", field: "suppliers" }),
      recipientLines: async () => [], askRows: async () => [],
    });
    expect(await res.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "suppliers" } });
    expect(mails).toHaveLength(0);
    const none = await sendAsk(post({ inquiryId: INQUIRY }), {
      ...base(false).deps, recipientIds: async () => [], sendAsk: async () => ({ code: "ok" }), recipientLines: async () => [], askRows: async () => [],
    });
    expect(none.status).toBe(404);
  });
});

describe("respond-to-inquiry with other times", () => {
  it("passes his own start and end on, and refuses other times without them", async () => {
    const { deps } = base();
    let given: unknown[] = [];
    const call = (answers: unknown[]) => respond(post({ inquiryId: INQUIRY, answers }), {
      ...deps, respond: async (_a, _i, a) => ((given = a), { code: "ok", validUntil: "2027-01-03" }),
    });
    const times = { itemId: ITEM, answer: "times", startsAt: "2027-03-03T09:00:00+01:00", endsAt: "2027-03-03T15:00:00+01:00" };
    expect(await (await call([times])).json()).toEqual({ ok: true, data: { validUntil: "2027-01-03" } });
    expect(given).toEqual([times]);
    expect((await (await call([{ itemId: ITEM, answer: "times" }])).json()).ok).toBe(false);
  });
});

describe("assign-inquiry in an inquiry of a project", () => {
  const input = { recipientId: RC1, projectId: PROJECT, responseIds: [RESPONSE], action: "assign" };
  it("Akkoord: mail.ask.approved with his shifts, and Dit keer niet for who had a yes on a full line", async () => {
    const { deps, mails, marked } = base();
    await assign(post(input), {
      ...deps,
      assign: async () => ({ code: "ok" }),
      assignShifts: async () => ({
        code: "ok", ask: true, result: "accepted", bookingId: "b1", created: true, email: "sven@rigging.nl", orgName: "Podium Noord",
        projectName: "Zomerfestival", projectId: PROJECT, shifts: [{ ...line, shiftId: "s1", roleName: "Rigger" }], notificationIds: ["x1"],
      } satisfies AssignedShifts),
      askRows: async (ids) => ids.map((id) => askRow({ notification_id: id })),
    });
    expect(mails.map((m) => [m.kind, m.to])).toEqual([["ask.approved", "sven@rigging.nl"], ["ask.notThisTime", "kees@licht.nl"]]);
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/b1`);
    expect(marked).toEqual(["x1"]);
  });

  it("Dit keer niet by hand: mail.ask.notThisTime with the shifts", async () => {
    const { deps, mails } = base();
    await assign(post({ ...input, action: "not_this_time" }), {
      ...deps,
      assign: async () => ({ code: "ok" }),
      assignShifts: async () => ({ code: "ok", ask: true, result: "not_this_time", email: "sven@rigging.nl", orgName: "Podium Noord",
        projectName: "Zomerfestival", shifts: [{ ...line, shiftId: "s1", roleName: "Rigger" }] }),
    });
    expect(mails.map((m) => m.kind)).toEqual(["ask.notThisTime"]);
    expect(mails[0]!.text).toContain("Opbouw");
  });
});

describe("remind-inquiry and close-inquiry in an inquiry of a project", () => {
  it("reminds the zzp'ers and each supplier with an open place", async () => {
    const { deps, mails } = base();
    const res = await remind(post({ inquiryId: INQUIRY }), {
      ...deps,
      remind: async () => ({ code: "ok", ask: true, recipients: ["sven@rigging.nl"], suppliers: [{ email: "lev@crew.nl", requestId: REQUEST }],
        orgName: "Podium Noord", projectName: "Zomerfestival", feedbackBy: "2027-02-20" }),
    });
    expect(await res.json()).toEqual({ ok: true, data: { reminded: 2, mailed: 2 } });
    expect(mails.map((m) => [m.kind, m.to])).toEqual([["ask.reminder", "sven@rigging.nl"], ["ask.supplierReminder", "lev@crew.nl"]]);
    expect(mails[0]!.text).toContain(`${ORIGIN}/mijn-uitvragen/${INQUIRY}`);
    expect(mails[1]!.text).toContain(`${ORIGIN}/aanvragen/${REQUEST}`);
  });

  it("reminds one supplier when asked for its request, and never a zzp'er and a request at once", async () => {
    const { deps, mails } = base();
    let given: unknown[] = [];
    const call = (body: unknown) => remind(post(body), {
      ...deps,
      remind: async (...args) => ((given = args.slice(1)), { code: "ok", ask: true, recipients: [], orgName: "Podium Noord",
        projectName: "Zomerfestival", suppliers: [{ email: "lev@crew.nl", requestId: REQUEST }] }),
    });
    expect(await (await call({ inquiryId: INQUIRY, requestId: REQUEST })).json()).toEqual({ ok: true, data: { reminded: 1, mailed: 1 } });
    expect(given).toEqual([INQUIRY, null, REQUEST]);
    expect(mails.map((m) => m.kind)).toEqual(["ask.supplierReminder"]);
    expect((await (await call({ inquiryId: INQUIRY, requestId: REQUEST, recipientId: RC1 })).json()).ok).toBe(false);
  });

  it("closing mails from its notifications: who did not answer, and the supplier", async () => {
    const { deps, mails } = base();
    const res = await close(post({ inquiryId: INQUIRY, action: "close" }), {
      ...deps,
      close: async () => ({ code: "ok", ask: true, state: "closed", notificationIds: ["a", "b"] }),
      askRows: async () => [
        askRow({ notification_id: "a", mail_kind: "ask.closed", to_email: "sven@rigging.nl", shifts: [] }),
        askRow({ notification_id: "b", mail_kind: "ask.supplierClosed", to_email: "lev@crew.nl", crew_request_id: REQUEST, shifts: [] }),
      ],
    });
    expect(await res.json()).toEqual({ ok: true, data: { state: "closed", mailed: 2 } });
    expect(mails.map((m) => m.kind)).toEqual(["ask.closed", "ask.supplierClosed"]);
  });
});

describe("send-reminders for the inquiry of a project", () => {
  it("mails the lapsing and lapsed answers, and once a day the new answers to the company", async () => {
    const mails: Mail[] = [];
    const emailed: string[] = [];
    const secret = "geheim-van-de-cron-0123456789";
    const res = await reminders(
      new Request("https://fn.example/send-reminders", { method: "POST", headers: { authorization: `Bearer ${secret}` } }),
      {
        secret, origin: ORIGIN, run: async () => [], emailed: async (id) => void emailed.push(id),
        send: async (mail) => (mails.push(mail), { sent: true }), log: () => undefined,
        queueAsks: async () => ["l1", "l2"],
        askRows: async () => [
          askRow({ notification_id: "l1", mail_kind: "ask.lapsing", to_email: "petra@podium.nl", person_name: "Sven", day: "2027-03-01", shifts: [] }),
          askRow({ notification_id: "l2", mail_kind: "ask.lapsed", to_email: "sven@rigging.nl" }),
        ],
        answerMails: async () => [{ inquiry_id: INQUIRY, project_id: PROJECT, project_name: "Zomerfestival", emails: ["petra@podium.nl"] }],
      },
    );
    expect((await res.json()).data.mailed).toBe(3);
    expect(mails.map((m) => m.kind)).toEqual(["ask.lapsing", "ask.lapsed", "ask.answers"]);
    expect(emailed).toEqual(["l1", "l2"]);
    expect(mails[2]!.text).toContain(`${ORIGIN}/projecten/${PROJECT}/uitvragen`);
  });
});

describe("the crew functions of the inquiry", () => {
  const deps = () => {
    const { deps: d, mails, marked } = base();
    return { mails, marked, deps: { ...d, requestRows: async () => [], planningRows: async () => [] } };
  };

  it("return-crew-name: the reason goes with it, and the supplier hears it", async () => {
    const { deps: d, mails } = deps();
    let input: unknown = null;
    const res = await returnName(async (_actor, v) => ((input = v), { code: "ok", requestId: REQUEST, notificationIds: ["r1"] }))(
      post({ slotId: SLOT, reason: "Liever iemand met ervaring" }),
      { ...d, askRows: async () => [askRow({ notification_id: "r1", mail_kind: "ask.nameReturned", to_email: "lev@crew.nl", crew_request_id: REQUEST })] },
    );
    expect(await res.json()).toEqual({ ok: true, data: { requestId: REQUEST, mailed: 1 } });
    expect(input).toEqual({ slotId: SLOT, reason: "Liever iemand met ervaring" });
    expect(mails[0]!.kind).toBe("ask.nameReturned");
    expect(mails[0]!.text).not.toContain("Liever iemand");
  });

  it("return-crew-name: the last shift of a zzp'er stays with the supplier", async () => {
    const { deps: d } = deps();
    const res = await returnName(async () => ({ code: "last_shift" }))(post({ slotId: SLOT }), d);
    expect(await res.json()).toEqual({ ok: false, error: { code: "conflict", reason: "last_shift" } });
  });

  it("set-crew-visible and set-crew-share: the switch, nothing mailed; someone else gets not_found", async () => {
    const { deps: d, mails } = deps();
    const conn = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    expect(await (await setVisible(async () => ({ code: "ok" }))(post({ supplierConnectionId: conn, visible: true }), d)).json())
      .toEqual({ ok: true, data: { mailed: 0 } });
    expect((await setShare(async () => ({ code: "not_allowed" }))(post({ crewMemberId: conn, share: true }), d)).status).toBe(404);
    expect((await (await setShare(async () => ({ code: "ok" }))(post({ crewMemberId: conn }), d)).json()).ok).toBe(false);
    expect(mails).toHaveLength(0);
  });
});
