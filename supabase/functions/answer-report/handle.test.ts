import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Answered, type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const REPORT = "55555555-5555-4555-8555-555555555555";
const jwt = (claims: object) => `Bearer eyJbeheer.${btoa(JSON.stringify(claims)).replace(/=+$/, "")}.handtekening`;

function setup(result: Answered, user: { id: string; email: string } | null = { id: "admin-1", email: "beheer@kordis.test" }) {
  const mails: Mail[] = [];
  const calls: Array<[string, string, string]> = [];
  const deps: Deps = {
    getUser: async () => user,
    answer: async (actor, reportId, answer) => {
      calls.push([actor, reportId, answer]);
      return result;
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
  };
  return { deps, mails, calls };
}
const post = (body: unknown, authorization = jwt({ aal: "aal2" })) =>
  new Request("https://f/answer-report", { method: "POST", headers: { origin: ORIGIN, authorization }, body: JSON.stringify(body) });

describe("answer-report", () => {
  it("de melder krijgt ons antwoord per mail, met waarover het ging", async () => {
    const answer = "We hebben het nagekeken bij de bron.\n\nEr komt een nieuwe versie.";
    const { deps, mails, calls } = setup({ result: "ok", email: "sven@example.nl", subject: "A1-verklaring", answer });
    const response = await handle(post({ reportId: REPORT, answer }), deps);
    expect((await response.json()).data).toEqual({ mailed: true });
    expect(calls).toEqual([["admin-1", REPORT, answer]]);
    expect(mails[0]!.to).toBe("sven@example.nl");
    expect(mails[0]!.subject).toBe("Antwoord op je melding over A1-verklaring");
    expect(mails[0]!.text).toContain("Je meldde dat iets niet meer klopte bij A1-verklaring. Dit is wat we vonden:");
    expect(mails[0]!.text).toContain("Er komt een nieuwe versie.");
    expect(mails[0]!.html).toContain("<p style=\"margin:0 0 16px;\">We hebben het nagekeken bij de bron.</p>");
  });

  it("alleen de beheerder met de code; zonder code of zonder sessie niets", async () => {
    for (const authorization of [jwt({ aal: "aal1" }), "Bearer nothing"]) {
      const { deps, calls } = setup({ result: "ok", email: "x@x.nl" });
      expect((await (await handle(post({ reportId: REPORT, answer: "Ja" }, authorization), deps)).json()).error).toEqual({ code: "not_found" });
      expect(calls).toHaveLength(0);
    }
    const nobody = setup({ result: "ok" }, null);
    expect((await (await handle(post({ reportId: REPORT, answer: "Ja" }), nobody.deps)).json()).error).toEqual({ code: "not_found" });
  });

  it("een keer: een beantwoorde melding geeft conflict en geen tweede mail; een leeg antwoord mag niet", async () => {
    const again = setup({ result: "already_answered" });
    expect((await (await handle(post({ reportId: REPORT, answer: "Nog eens" }), again.deps)).json()).error).toEqual({ code: "conflict" });
    expect(again.mails).toHaveLength(0);
    const empty = setup({ result: "ok" });
    expect((await (await handle(post({ reportId: REPORT, answer: "   " }), empty.deps)).json()).error).toEqual({ code: "invalid_input", field: "answer" });
    expect(empty.calls).toHaveLength(0);
  });
});
