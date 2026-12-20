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
  it("alleen met de sleutel met alle rechten; een sessie of niets geeft not_found", async () => {
    for (const authorization of [null, "Bearer eyJ.een.sessie", "Bearer sleutel-met-alle-rechte"]) {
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
