import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, type Withdrawn } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const DOC = "99999999-9999-4999-8999-999999999999";

function setup(result: Withdrawn) {
  const mails: Mail[] = [];
  const deps: Deps = {
    getUser: async () => ({ id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    withdraw: async () => result,
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-02T10:00:00Z"),
  };
  return { deps, mails };
}
const post = (b: unknown) => new Request("https://f/withdraw-agreement", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(b) });

describe("withdraw-agreement", () => {
  it("trekt in en zegt het tegen wie nog niet tekende, zonder knop", async () => {
    const { deps, mails } = setup({ code: "ok", documentId: DOC, title: "Opdrachtbevestiging Festival Noord", orgName: "Podium Noord", emails: ["sven@example.nl"], bookingId: "b1", standingAgreementId: null });
    const res = await (await handle(post({ documentId: DOC }), deps)).json();
    expect(res).toEqual({ ok: true, data: { documentId: DOC, bookingId: "b1", standingAgreementId: null } });
    expect(mails.map((m) => m.to)).toEqual(["sven@example.nl"]);
    expect(mails[0]!.subject).toBe("Opdrachtbevestiging Festival Noord is ingetrokken");
    expect(mails[0]!.text).not.toContain("http");
  });

  it("al getekend kan niet meer, en wie het niet mag krijgt niets", async () => {
    expect((await (await handle(post({ documentId: DOC }), setup({ code: "conflict" }).deps)).json()).error).toEqual({ code: "conflict" });
    expect((await (await handle(post({ documentId: DOC }), setup({ code: "not_found" }).deps)).json()).error).toEqual({ code: "not_found" });
  });
});
