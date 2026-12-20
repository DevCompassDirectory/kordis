import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle } from "./handle.ts";

function setup() {
  const mails: Mail[] = [];
  const emails: string[] = [];
  const deps: Deps = {
    serviceKey: "sleutel-met-alle-rechten",
    createInvite: async (email) => {
      emails.push(email);
      return { token_id: "t-1", expires_at: "2027-01-03T10:00:00Z" };
    },
    createAdminInvite: async (actor, email) => {
      emails.push(`${actor}:${email}`);
      return actor === "admin-1" ? { token_id: "t-2", expires_at: "2027-01-03T10:00:00Z" } : { token_id: null, expires_at: null };
    },
    getUser: async (authorization) =>
      authorization?.startsWith("Bearer eyJ") ? { id: authorization.includes("gewoon") ? "user-2" : "admin-1", email: "a@kordis.nl" } : null,
    origins: ["https://kordis-iota.vercel.app"],
    send: async (mail) => {
      mails.push(mail);
      return { sent: false };
    },
    site: "https://kordis-iota.vercel.app",
    newToken: () => "pilot-token-0123456789abcdefgh",
  };
  return { deps, mails, emails };
}

const post = (authorization: string | null) =>
  new Request("https://f/invite-pilot", {
    method: "POST",
    headers: authorization ? { authorization } : {},
    body: JSON.stringify({ email: "Mark@DeWit.nl" }),
  });

describe("invite-pilot", () => {
  const jwt = (claims: object, name = "beheer") => `Bearer eyJ${name}.${btoa(JSON.stringify(claims)).replace(/=+$/, "")}.handtekening`;

  it("met een sessie van de beheerder met de code: via admin_pilot_invite, met hem als wie het deed", async () => {
    const { deps, emails } = setup();
    const response = await handle(post(jwt({ aal: "aal2" })), deps);
    expect((await response.json()).ok).toBe(true);
    expect(emails).toEqual(["admin-1:mark@dewit.nl"]);
  });

  it("zonder de code, of als gewone gebruiker, geeft een sessie not_found", async () => {
    for (const authorization of [jwt({ aal: "aal1" }), jwt({ aal: "aal2" }, "gewoon")]) {
      const { deps } = setup();
      const response = await handle(post(authorization), deps);
      expect((await response.json()).error.code).toBe("not_found");
    }
  });

  it("alleen met de sleutel met alle rechten of een sessie; niets geeft not_found", async () => {
    for (const authorization of [null, "Bearer sleutel-met-alle-rechte"]) {
      const { deps, emails } = setup();
      const response = await handle(post(authorization), deps);
      expect((await response.json()).error.code).toBe("not_found");
      expect(emails).toHaveLength(0);
    }
  });

  it("geeft de link terug en stuurt de mail van de pilot", async () => {
    const { deps, mails, emails } = setup();
    const response = await handle(post("Bearer sleutel-met-alle-rechten"), deps);
    expect(await response.json()).toEqual({
      ok: true,
      data: { link: "https://kordis-iota.vercel.app/uitnodiging/pilot-token-0123456789abcdefgh", expiresAt: "2027-01-03T10:00:00Z", mailSent: false },
    });
    expect(emails).toEqual(["mark@dewit.nl"]);
    expect(mails[0]!.subject).toBe("Welkom bij de pilot van Kordis");
  });
});
