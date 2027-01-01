import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Deps, handle, type PartyReminded, type Reminded } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const REQUEST = "77777777-7777-4777-8777-777777777777";

function setup(result: Reminded) {
  const mails: Mail[] = [];
  const hashes: string[] = [];
  const deps: Deps = {
    getUser: async () => ({ id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    remindParty: async () => ({ code: "not_found" }),
    remind: async (_actor, _request, hash) => {
      hashes.push(hash);
      return result;
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-02T10:00:00Z"),
    newToken: () => "fresh-token-0123456789abcdef",
  };
  return { deps, mails, hashes };
}
const post = (b: unknown) => new Request("https://f/remind-signature", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(b) });

describe("remind-signature", () => {
  it("een herinnering met een nieuwe link", async () => {
    const { deps, mails, hashes } = setup({ code: "ok", email: "sven@example.nl", orgName: "Podium Noord", title: "Vaste afspraak Geluid" });
    expect((await (await handle(post({ requestId: REQUEST }), deps)).json()).data).toEqual({ mailed: true });
    expect(hashes).toEqual([await tokenHash("fresh-token-0123456789abcdef")]);
    expect(mails[0]!.subject).toBe("Herinnering: Podium Noord wacht op je handtekening");
    expect(mails[0]!.text).toContain(`${ORIGIN}/ondertekenen/fresh-token-0123456789abcdef`);
  });

  it("niet vaker dan een keer per dag", async () => {
    const { deps, mails } = setup({ code: "conflict", reason: "recent" });
    expect((await (await handle(post({ requestId: REQUEST }), deps)).json()).error).toEqual({ code: "conflict", reason: "recent" });
    expect(mails).toHaveLength(0);
  });
});

const BOOKING = "88888888-8888-4888-8888-888888888888";
function partySetup(result: PartyReminded) {
  const mails: Mail[] = [];
  const { deps } = setup({ code: "not_found" });
  deps.remindParty = async () => result;
  deps.send = async (mail) => {
    mails.push(mail);
    return { sent: true };
  };
  return { deps, mails };
}
const partyPost = post;
const ok: PartyReminded = { code: "ok", email: "ilse@example.nl", name: "Ilse Verhoef", orgName: "Dijkman Events", projectName: "Zomerfeest", bookingId: BOOKING, names: ["Sanne de Vries", "Ruben Bakker"] };

describe("remind-signature via de partij (3.202)", () => {
  it("een mail met de namen van wie nog moet tekenen, naar zijn klus", async () => {
    const { deps, mails } = partySetup(ok);
    expect((await (await handle(partyPost({ bookingId: BOOKING }), deps)).json()).data).toEqual({ mailed: true, names: ["Sanne de Vries", "Ruben Bakker"] });
    expect(mails[0]!.subject).toBe("Herinnering: documenten voor Zomerfeest");
    expect(mails[0]!.text).toContain("Dijkman Events");
    expect(mails[0]!.text).toContain("Sanne de Vries en Ruben Bakker");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/${BOOKING}`);
  });

  it("geen mail als hij geen mail wil over Dossier en documenten; de melding is er wel", async () => {
    const { deps, mails } = partySetup({ ...ok, email: null });
    expect((await (await handle(partyPost({ bookingId: BOOKING }), deps)).json()).data).toEqual({ mailed: false, names: ok.names });
    expect(mails).toHaveLength(0);
  });

  it("niet vaker dan een keer per dag", async () => {
    const { deps, mails } = partySetup({ code: "conflict", reason: "recent" });
    expect((await (await handle(partyPost({ bookingId: BOOKING }), deps)).json()).error).toEqual({ code: "conflict", reason: "recent" });
    expect(mails).toHaveLength(0);
  });

  it("zonder geldige klus niets", async () => {
    const { deps } = partySetup(ok);
    expect((await (await handle(partyPost({ bookingId: "nee" }), deps)).json()).error).toEqual({ code: "invalid_input", field: "bookingId" });
  });
});
