import { describe, expect, it } from "vitest";
import { type Deps, handle, type UpdateArgs } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ORG = "11111111-1111-4111-8111-111111111111";

function setup(options: { user?: boolean; code?: string } = {}) {
  const calls: UpdateArgs[] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "owner-1", email: "mark@dewit.nl" }),
    hit: async () => true,
    update: async (args) => (calls.push(args), options.code ?? "ok"),
    origins: [ORIGIN],
    now: () => new Date("2026-12-20T10:00:00Z"),
  };
  return { deps, calls };
}

const post = (body: unknown) =>
  new Request("https://f/update-registration", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("update-registration", () => {
  it("without a session nothing changes", async () => {
    const { deps, calls } = setup({ user: false });
    expect((await (await handle(post({ orgId: ORG, country: "BE", registrationNumber: "0123456789" }), deps)).json()).error.code).toBe("not_found");
    expect(calls).toHaveLength(0);
  });

  it("the kind of number follows the country", async () => {
    const { deps, calls } = setup();
    expect((await handle(post({ orgId: ORG, country: "BE", registrationNumber: "BE 0123.456.789" }), deps)).status).toBe(200);
    expect(calls[0]).toMatchObject({ countryCode: "BE", kind: "kbo", number: "0123456789" });
    await handle(post({ orgId: ORG, country: "DE", registrationNumber: "12/345/67890", tradeRegisterNumber: "HRB 1234" }), deps);
    expect(calls[1]).toMatchObject({ countryCode: "DE", kind: "tax_number", tradeRegisterNumber: "HRB1234" });
    await handle(post({ orgId: ORG, country: "other", registrationNumber: "AT-123", vatNumber: "ATU123" }), deps);
    expect(calls[2]).toMatchObject({ countryCode: "ZZ", kind: "other", vatNumber: "ATU123" });
  });

  it("a number that does not fit the country is refused at the field, before the database", async () => {
    const { deps, calls } = setup();
    const body = await (await handle(post({ orgId: ORG, country: "NL", registrationNumber: "1234" }), deps)).json();
    expect(body.error).toMatchObject({ code: "invalid_input", field: "registrationNumber", reason: "kvk" });
    expect(calls).toHaveLength(0);
  });

  it("not the owner: the same answer as not there", async () => {
    const { deps } = setup({ code: "not_found" });
    expect((await (await handle(post({ orgId: ORG, country: "NL", registrationNumber: "12345678" }), deps)).json()).error.code).toBe("not_found");
  });
});
