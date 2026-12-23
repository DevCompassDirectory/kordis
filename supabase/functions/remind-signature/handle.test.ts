import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Deps, handle, type Reminded } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const REQUEST = "77777777-7777-4777-8777-777777777777";

function setup(result: Reminded) {
  const mails: Mail[] = [];
  const hashes: string[] = [];
  const deps: Deps = {
    getUser: async () => ({ id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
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
