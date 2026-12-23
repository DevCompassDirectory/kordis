import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { inquiryPaths } from "./mail/inquiryMails.ts";
import { handle as assign, type Assigned, type Deps as AssignDeps } from "../assign-inquiry/handle.ts";
import { handle as close, type Closed } from "../close-inquiry/handle.ts";
import { handle as view, shown } from "../get-inquiry-by-token/handle.ts";
import { handle as remind } from "../remind-inquiry/handle.ts";
import { handle as respond, type Responded } from "../respond-to-inquiry/handle.ts";
import { handle as sendInquiry, type Sent } from "../send-inquiry/handle.ts";
import type { Mail } from "./mail/send.ts";
import { tokenHash } from "./token.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const INQUIRY = "11111111-1111-4111-8111-111111111111";
const RESPONSE = "22222222-2222-4222-8222-222222222222";
const BOOKING = "33333333-3333-4333-8333-333333333333";
const RC1 = "44444444-4444-4444-8444-444444444444";
const RC2 = "55555555-5555-4555-8555-555555555555";
const ITEM = "66666666-6666-4666-8666-666666666666";

function base(user = true) {
  const mails: Mail[] = [];
  let n = 0;
  return {
    mails,
    deps: {
      getUser: async () => (user ? { id: "planner-1", email: "petra@podium.nl" } : null),
      hit: async () => true,
      origins: [ORIGIN],
      now: () => new Date("2026-12-23T10:00:00Z"),
      send: async (mail: Mail) => {
        mails.push(mail);
        return { sent: true };
      },
      newToken: () => `link-token-nummer-${String(++n).padStart(4, "0")}-abcdef`,
    },
  };
}

const post = (body: unknown) =>
  new Request("https://f/x", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

const noMoney = (mail: Mail) => expect(mail.text).not.toMatch(/€|\d+,\d{2}/);

describe("de paden van de mails", () => {
  it("zijn gelijk aan het register", () => {
    expect(routes.linkInquiry.path).toBe(`${inquiryPaths.link}:token`);
    expect(routes.myInquiry.path).toBe(`${inquiryPaths.mine}:id`);
    expect(routes.inquiry.path).toBe(`${inquiryPaths.company}:id`);
    expect(routes.job.path).toBe(`${inquiryPaths.myJob}:id`);
  });
});

describe("send-inquiry", () => {
  it("een eigen link per persoon, naar D4, met het aantal projecten en de datum; de database krijgt alleen de hash", async () => {
    const { deps, mails } = base();
    let hashes: Record<string, string> = {};
    const response = await sendInquiry(post({ inquiryId: INQUIRY }), {
      ...deps,
      recipientIds: async () => [RC1, RC2],
      sendInquiry: async (_actor, _id, tokens) => {
        hashes = tokens;
        return {
          code: "ok", orgName: "Podium Noord", senderName: "Petra Jansen", feedbackBy: "2026-12-28",
          recipients: [{ recipientId: RC1, email: "sven@rigging.nl", projects: 2 }, { recipientId: RC2, email: "anna@licht.nl", projects: 1 }],
        } satisfies Sent;
      },
    });
    expect(await response.json()).toEqual({ ok: true, data: { inquiryId: INQUIRY, sent: 2, mailed: 2 } });
    expect(hashes[RC1]).toBe(await tokenHash("link-token-nummer-0001-abcdef"));
    expect(mails.map((m) => m.to)).toEqual(["sven@rigging.nl", "anna@licht.nl"]);
    expect(mails[0]!.subject).toBe("Podium Noord vraagt wat je kan");
    expect(mails[0]!.text).toContain("Petra Jansen van Podium Noord stuurt je een lijst met 2 projecten.");
    expect(mails[0]!.text).toContain("koppelt terug voor 28 december 2026");
    expect(mails[0]!.text).toContain(`${ORIGIN}/uitvraag/link-token-nummer-0001-abcdef`);
    expect(mails[0]!.text).not.toContain("anna@licht.nl");
    noMoney(mails[0]!);
  });

  it("de codes van de database komen mee, zonder mail; zonder sessie niets", async () => {
    const { deps, mails } = base();
    const response = await sendInquiry(post({ inquiryId: INQUIRY }), {
      ...deps, recipientIds: async () => [], sendInquiry: async () => ({ code: "invalid_input", field: "title" }),
    });
    expect(await response.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "title" } });
    expect(mails).toHaveLength(0);
    const anonymous = base(false);
    const none = await sendInquiry(post({ inquiryId: INQUIRY }), {
      ...anonymous.deps, recipientIds: async () => [], sendInquiry: async () => ({ code: "ok" }),
    });
    expect(none.status).toBe(404);
  });
});

describe("get-inquiry-by-token", () => {
  it("toont per stand alleen wat mag", () => {
    expect(shown({ code: "ok", status: "mine", email: "a@b.nl", inquiryId: INQUIRY, inquiry: { id: INQUIRY } }))
      .toEqual({ state: "open", status: "mine", email: "a@b.nl", inquiryId: INQUIRY, inquiry: { id: INQUIRY } });
    expect(shown({ code: "token_revoked", orgName: "Podium Noord", inquiry: { id: INQUIRY } }))
      .toEqual({ state: "revoked", inquiryId: null, orgName: "Podium Noord" });
    expect(shown({ code: "token_blocked" })).toEqual({ state: "blocked" });
    expect(shown({ code: "iets anders" })).toEqual({ state: "invalid" });
  });

  it("een token dat geen token is komt niet bij de database", async () => {
    const { deps } = base(false);
    let called = false;
    const response = await view(post({ token: "kort" }), { ...deps, view: async () => { called = true; return { code: "ok" }; } });
    expect((await response.json()).error.code).toBe("token_invalid");
    expect(called).toBe(false);
  });
});

describe("respond-to-inquiry", () => {
  const answers = [{ itemId: ITEM, answer: "partly", days: ["2027-03-03"], note: "Graag" }];

  it("alleen met een sessie; het bedrijf krijgt hooguit een mail met het aantal, nooit het antwoord", async () => {
    const { deps, mails } = base();
    let sent: unknown[] = [];
    const response = await respond(post({ inquiryId: INQUIRY, answers }), {
      ...deps,
      respond: async (_actor, _id, list) => {
        sent = list;
        return { code: "ok", validUntil: "2026-12-26", mailTo: ["petra@podium.nl"], fresh: 3, title: "Zomer" } satisfies Responded;
      },
    });
    expect(await response.json()).toEqual({ ok: true, data: { validUntil: "2026-12-26" } });
    expect(sent).toEqual(answers);
    expect(mails).toHaveLength(1);
    expect(mails[0]!.subject).toBe("3 nieuwe antwoorden op Zomer");
    expect(mails[0]!.text).toContain(`${ORIGIN}/uitvragen/${INQUIRY}`);
    expect(mails[0]!.text).not.toContain("Graag");
    const anonymous = base(false);
    expect((await respond(post({ inquiryId: INQUIRY, answers }), { ...anonymous.deps, respond: async () => ({ code: "ok" }) })).status).toBe(404);
  });

  it("geen mail als hij vandaag al ging; een gesloten uitvraag geeft de reden", async () => {
    const { deps, mails } = base();
    await respond(post({ inquiryId: INQUIRY, answers }), { ...deps, respond: async () => ({ code: "ok", mailTo: [], fresh: 0 }) });
    expect(mails).toHaveLength(0);
    const closed = await respond(post({ inquiryId: INQUIRY, answers }), { ...deps, respond: async () => ({ code: "conflict", reason: "lapsed" }) });
    expect(await closed.json()).toEqual({ ok: false, error: { code: "conflict", reason: "lapsed" } });
    const wrong = await respond(post({ inquiryId: INQUIRY, answers: [{ itemId: ITEM, answer: "misschien" }] }), { ...deps, respond: async () => ({ code: "ok" }) });
    expect((await wrong.json()).error).toEqual({ code: "invalid_input", field: "answers" });
  });
});

describe("assign-inquiry", () => {
  const done: Assigned = {
    code: "ok", email: "sven@rigging.nl", name: "Sven", orgName: "Podium Noord", inviterName: "Petra Jansen",
    projectName: "Zomerfestival", projectId: "p1", inquiryId: INQUIRY,
  };
  function run(result: Assigned, extra: Partial<AssignDeps> = {}) {
    const { deps, mails } = base();
    const calls: Array<{ action: string; hashes: number }> = [];
    const all: AssignDeps = {
      ...deps,
      assign: async (_actor, _id, action, hashes) => {
        calls.push({ action, hashes: hashes.length });
        return result;
      },
      ...extra,
    };
    return { all, mails, calls };
  }

  it("binnen de termijn: een mail naar de klus, daarna de documenten om te tekenen", async () => {
    const issued: string[] = [];
    const { all, mails } = run({ ...done, result: "accepted", jobs: [{ bookingId: BOOKING, startsOn: "2027-03-03", endsOn: "2027-03-05", token: null, deadline: null }] }, {
      pendingSignatures: async () => ["req-1"],
      issueSignature: async (id) => { issued.push(id); return { code: "ok", email: "sven@rigging.nl", title: "Huisregels", orgName: "Podium Noord" }; },
    });
    const response = await assign(post({ responseId: RESPONSE, action: "assign" }), all);
    expect(await response.json()).toEqual({ ok: true, data: { result: "accepted", bookingIds: [BOOKING], projectId: "p1" } });
    expect(mails[0]!.subject).toBe("Je bent toegewezen op Zomerfestival");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/${BOOKING}`);
    expect(issued).toEqual(["req-1"]);
    expect(mails).toHaveLength(2);
    noMoney(mails[0]!);
  });

  it("na de termijn: een uitnodiging per reeks dagen, elk met een eigen link", async () => {
    const { all, mails, calls } = run({ ...done, result: "invited", jobs: [
      { bookingId: "b1", startsOn: "2027-03-03", endsOn: "2027-03-03", token: 1, deadline: "2027-02-26T09:00:00Z" },
      { bookingId: "b2", startsOn: "2027-03-05", endsOn: "2027-03-05", token: 2, deadline: "2027-02-26T09:00:00Z" },
    ] });
    await assign(post({ responseId: RESPONSE, action: "assign" }), all);
    expect(calls[0]!.hashes).toBe(40);
    expect(mails.map((m) => m.text.match(/\/klus\/(\S+)/)?.[1])).toEqual(["link-token-nummer-0001-abcdef", "link-token-nummer-0002-abcdef"]);
  });

  it("zonder afspraken een concept: nog geen mail. Dit keer niet: een mail zonder knop", async () => {
    const draft = run({ ...done, result: "draft", jobs: [{ bookingId: BOOKING, startsOn: "2027-03-03", endsOn: "2027-03-03", token: null, deadline: null }] });
    await assign(post({ responseId: RESPONSE, action: "assign" }), draft.all);
    expect(draft.mails).toHaveLength(0);
    const no = run({ ...done, result: "not_this_time" });
    await assign(post({ responseId: RESPONSE, action: "not_this_time" }), no.all);
    expect(no.calls[0]!.hashes).toBe(0);
    expect(no.mails[0]!.subject).toBe("Podium Noord: dit keer niet");
    expect(no.mails[0]!.text).not.toContain("http");
  });

  it("een volle regel geeft de reden mee", async () => {
    const { all } = run({ code: "conflict", reason: "full" });
    expect(await (await assign(post({ responseId: RESPONSE, action: "assign" }), all)).json()).toEqual({ ok: false, error: { code: "conflict", reason: "full" } });
  });
});

describe("close-inquiry en remind-inquiry", () => {
  it("sluiten: iedereen een bericht naar de uitvraag in de app; intrekken: zonder knop", async () => {
    for (const state of ["closed", "cancelled"] as const) {
      const { deps, mails } = base();
      await close(post({ inquiryId: INQUIRY, action: state === "closed" ? "close" : "cancel" }), {
        ...deps, close: async () => ({ code: "ok", state, orgName: "Podium Noord", recipients: ["a@b.nl", "c@d.nl"] } satisfies Closed),
      });
      expect(mails).toHaveLength(2);
      if (state === "closed") expect(mails[0]!.text).toContain(`${ORIGIN}/mijn-uitvragen/${INQUIRY}`);
      else expect(mails[0]!.text).not.toContain("http");
    }
  });

  it("herinneren: naar de uitvraag in de app, met de datum", async () => {
    const { deps, mails } = base();
    const response = await remind(post({ inquiryId: INQUIRY, recipientId: RC1 }), {
      ...deps, remind: async (_a, _i, recipient) => ({ code: "ok", recipients: recipient ? ["sven@rigging.nl"] : [], orgName: "Podium Noord", feedbackBy: "2026-12-28" }),
    });
    expect(await response.json()).toEqual({ ok: true, data: { reminded: 1, mailed: 1 } });
    expect(mails[0]!.text).toContain("Dat kan tot 28 december 2026.");
    expect(mails[0]!.text).toContain(`${ORIGIN}/mijn-uitvragen/${INQUIRY}`);
  });
});
