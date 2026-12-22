import { describe, expect, it } from "vitest";
import { type Deps, handle, type IntroView } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const TOKEN = "token-voor-sven-0123456789abcdef";

function setup(view: IntroView, user: string | null = null) {
  const seen: Array<string | null> = [];
  const deps: Deps = {
    hit: async () => true,
    getUser: async () => (user ? { id: user, email: "sven@rigging.nl" } : null),
    view: async (_hash, userId) => {
      seen.push(userId);
      return view;
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-21T10:00:00Z"),
  };
  return { deps, seen };
}

const post = (body: unknown) => new Request("https://f/get-intro-by-token", { method: "POST", headers: { origin: ORIGIN }, body: JSON.stringify(body) });
const open: IntroView = { code: "ok", side: "hiring_org", email: "sven@rigging.nl", orgName: "Podium Noord", inviterName: "Petra Jansen", expiresAt: "2027-01-04T10:00:00Z", hasAccount: true, status: "ok", orgs: [] };

describe("get-intro-by-token", () => {
  it("toont een open uitnodiging, en geeft de sessie door als die er is", async () => {
    const { deps, seen } = setup(open, "user-1");
    const body = (await (await handle(post({ token: TOKEN }), deps)).json()).data;
    expect(body).toMatchObject({ state: "open", side: "hiring_org", orgName: "Podium Noord", inviterName: "Petra Jansen", status: "ok" });
    expect(seen).toEqual(["user-1"]);
  });

  it("een gebruikte link zegt niet wie uitnodigde; een onbekende niets", async () => {
    expect((await (await handle(post({ token: TOKEN }), setup({ code: "token_used", usedAt: "x", inviterName: "Petra" }).deps)).json()).data).toEqual({ state: "used", usedAt: "x" });
    expect((await (await handle(post({ token: TOKEN }), setup({ code: "token_invalid" }).deps)).json()).data).toEqual({ state: "invalid" });
    expect((await (await handle(post({ token: "kort" }), setup(open).deps)).json()).error.code).toBe("token_invalid");
  });

  it("de afspraak die meekwam staat erbij zolang de link goed is", async () => {
    const terms = { agreementId: "a", proposalId: "p", name: "Bouwer", effectiveFrom: "2027-01-05", terms: { rate_cents: 4500, rate_unit: "hour" } };
    const withTerms = setup(open);
    withTerms.deps.terms = async () => terms;
    expect((await (await handle(post({ token: TOKEN }), withTerms.deps)).json()).data.terms).toEqual(terms);
    const used = setup({ code: "token_used", usedAt: "x" });
    used.deps.terms = async () => terms;
    expect((await (await handle(post({ token: TOKEN }), used.deps)).json()).data.terms).toBeUndefined();
  });
});
