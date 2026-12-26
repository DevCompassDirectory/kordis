import { describe, expect, it } from "vitest";
import type { ConversationDeps, ConversationResult } from "../_shared/conversation.ts";
import type { ConversationMailRow } from "../_shared/mail/messageMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { MAX_MESSAGES_PER_HOUR, makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CONVERSATION = "33333333-3333-4333-8333-333333333333";
const MESSAGE = "44444444-4444-4444-8444-444444444444";
const PROJECT = "55555555-5555-4555-8555-555555555555";
const BODY = "De truck staat om zeven uur bij poort B";

const rows: ConversationMailRow[] = [
  {
    notification_id: "n-1", profile_id: "p-1", to_email: "sven@rigging.nl", template: "chat.new", name: "Zomerfestival",
    org_name: "Podium BV", project_name: "Zomerfestival", soort: "project", link_id: PROJECT, mail_group: "messages",
  },
  {
    notification_id: "n-2", profile_id: "p-2", to_email: "petra@podium.nl", template: "message.toOrg", name: "Licht en Zo",
    org_name: "Podium BV", project_name: null, soort: "bedrijf", link_id: CONVERSATION, mail_group: "messages",
  },
];

function setup(options: { result?: Partial<ConversationResult>; rows?: ConversationMailRow[]; failTo?: string } = {}) {
  const mails: Mail[] = [];
  const marked: string[] = [];
  const asked: string[][] = [];
  const result: ConversationResult = {
    code: "ok", conversationId: CONVERSATION, messageId: MESSAGE, notificationIds: ["n-1", "n-2", "n-3"], mailIds: ["n-1", "n-2"],
    ...options.result,
  };
  const deps: ConversationDeps = {
    getUser: async () => ({ id: "anna-1", email: "anna@podium.nl" }),
    hit: async () => true,
    send: async (mail) => {
      mails.push(mail);
      return { sent: mail.to !== options.failTo };
    },
    mailRows: async (ids) => {
      asked.push(ids);
      return options.rows ?? rows;
    },
    markMailed: async (id) => {
      marked.push(id);
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-26T10:00:00Z"),
  };
  const calls: unknown[] = [];
  const handle = makeHandle(async (actor, input) => {
    calls.push({ actor, input });
    return result;
  });
  return { deps, mails, marked, asked, calls, handle };
}
const request = (body: unknown) =>
  new Request("https://f/post-conversation-message", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("post-conversation-message", () => {
  it("keeps the message, mails the mailIds without the text and marks every mail that went", async () => {
    const { deps, mails, marked, asked, calls, handle } = setup();
    const res = await (await handle(request({ conversationId: CONVERSATION, body: `  ${BODY}  ` }), deps)).json();
    expect(res).toEqual({ ok: true, data: { conversationId: CONVERSATION, messageId: MESSAGE } });
    expect(calls).toEqual([{ actor: "anna-1", input: { conversationId: CONVERSATION, body: BODY } }]);
    expect(asked).toEqual([["n-1", "n-2"]]);
    expect(mails.map((m) => m.kind)).toEqual(["chat.new", "message.toOrg"]);
    expect(mails.every((m) => m.group === "messages")).toBe(true);
    for (const mail of mails) {
      expect(mail.text).not.toContain("truck");
      expect(mail.html).not.toContain("truck");
      expect(mail.subject).not.toContain("truck");
    }
    expect(mails[0]!.text).toContain(`${ORIGIN}/berichten/project/${PROJECT}`);
    expect(mails[1]!.text).toContain(`${ORIGIN}/berichten/bedrijf/${CONVERSATION}`);
    expect(marked).toEqual(["n-1", "n-2"]);
  });

  it("does not mark a mail that did not go", async () => {
    const { deps, marked, handle } = setup({ failTo: "sven@rigging.nl" });
    await handle(request({ conversationId: CONVERSATION, body: BODY }), deps);
    expect(marked).toEqual(["n-2"]);
  });

  it("asks for no rows without mailIds", async () => {
    const { deps, mails, asked, handle } = setup({ result: { mailIds: [] } });
    const res = await (await handle(request({ conversationId: CONVERSATION, body: BODY }), deps)).json();
    expect(res.ok).toBe(true);
    expect(asked).toHaveLength(0);
    expect(mails).toHaveLength(0);
  });

  it("answers ok when the mail rows fail", async () => {
    const { deps, handle } = setup();
    deps.mailRows = async () => {
      throw new Error("down");
    };
    const res = await (await handle(request({ conversationId: CONVERSATION, body: BODY }), deps)).json();
    expect(res.ok).toBe(true);
  });

  it("an empty message or one over 4000 characters does not go", async () => {
    const { deps, calls, handle } = setup();
    for (const body of ["   ", "x".repeat(4001)]) {
      const res = await (await handle(request({ conversationId: CONVERSATION, body }), deps)).json();
      expect(res).toEqual({ ok: false, error: { code: "invalid_input", field: "body" } });
    }
    expect(calls).toHaveLength(0);
  });

  it.each([
    [{ code: "not_found" }, { code: "not_found" }],
    [{ code: "not_allowed" }, { code: "not_found" }],
    [{ code: "closed", reason: "supplier_ended" }, { code: "locked", reason: "supplier_ended" }],
    [{ code: "closed", reason: "archived" }, { code: "locked", reason: "archived" }],
    [{ code: "invalid" }, { code: "invalid_input" }],
  ])("maps %o and sends nothing", async (result, error) => {
    const { deps, mails, handle } = setup({ result: { ...result, conversationId: undefined, mailIds: ["n-1"] } });
    const res = await (await handle(request({ conversationId: CONVERSATION, body: BODY }), deps)).json();
    expect(res).toEqual({ ok: false, error });
    expect(mails).toHaveLength(0);
  });

  it("has a limit of 120 an hour", async () => {
    expect(MAX_MESSAGES_PER_HOUR).toBe(120);
    const { deps, calls, handle } = setup();
    deps.hit = async () => false;
    const res = await (await handle(request({ conversationId: CONVERSATION, body: BODY }), deps)).json();
    expect(res.error.code).toBe("rate_limited");
    expect(calls).toHaveLength(0);
  });
});
