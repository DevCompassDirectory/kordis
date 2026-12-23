import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle, type Reminded } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ITEM = "77777777-7777-4777-8777-777777777777";

function setup(result: Reminded, user: { id: string; email: string } | null = { id: "planner-1", email: "petra@podium.nl" }) {
  const mails: Mail[] = [];
  const deps: Deps = {
    getUser: async () => user,
    hit: async () => true,
    remind: async () => result,
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-02T10:00:00Z"),
  };
  return { deps, mails };
}
const post = (b: unknown) => new Request("https://f/remind-country-item", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(b) });

describe("remind-country-item", () => {
  it("een herinnering met het item, het land en de termijn, en de link naar de klus", async () => {
    const { deps, mails } = setup({ code: "ok", email: "sven@example.nl", item: "Online melding van de klus", countryCode: "CH",
      dueOn: "2099-06-20", bookingId: "b-1", projectName: "Festival Zürich" });
    expect((await (await handle(post({ itemId: ITEM }), deps)).json()).data).toEqual({ mailed: true });
    expect(mails[0]!.subject).toBe("Online melding van de klus voor Zwitserland: indienen voor 20 juni 2099");
    expect(mails[0]!.text).toContain("Voor je klus op Festival Zürich moet dit voor 20 juni 2099 geregeld zijn.");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/b-1`);
  });

  it("niet vaker dan een keer per dag, en zonder sessie niets", async () => {
    const recent = setup({ code: "conflict", reason: "recent" });
    expect((await (await handle(post({ itemId: ITEM }), recent.deps)).json()).error).toEqual({ code: "conflict", reason: "recent" });
    expect(recent.mails).toHaveLength(0);
    const nobody = setup({ code: "ok" }, null);
    expect((await (await handle(post({ itemId: ITEM }), nobody.deps)).json()).error).toEqual({ code: "not_found" });
  });
});
