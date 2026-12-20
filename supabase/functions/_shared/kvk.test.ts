import { describe, expect, it } from "vitest";
import { kvkLookup } from "./kvk.ts";

const answer = (status: number, body: unknown = {}) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe("kvk", () => {
  it("without a key there is no check, and nothing is asked", async () => {
    let asked = false;
    const lookup = kvkLookup(undefined, "https://kvk.test", (async () => ((asked = true), new Response("{}"))) as unknown as typeof fetch);
    expect(await lookup("12345678")).toEqual({ state: "unavailable" });
    expect(asked).toBe(false);
  });

  it("reads the name and the visiting address", async () => {
    let seen: { url: string; key: string | null } | null = null;
    const fetcher = (async (url: string, init: RequestInit) => {
      seen = { url, key: new Headers(init.headers).get("apikey") };
      return new Response(
        JSON.stringify({
          naam: "De Wit Licht B.V.",
          _embedded: {
            hoofdvestiging: {
              adressen: [
                { type: "postadres", straatnaam: "Postbus", huisnummer: 1, postcode: "1000AA", plaats: "Amsterdam" },
                { type: "bezoekadres", straatnaam: "Kade", huisnummer: 12, huisletter: "a", huisnummerToevoeging: "2", postcode: "3011AB", plaats: "Rotterdam" },
              ],
            },
          },
        }),
      );
    }) as unknown as typeof fetch;
    expect(await kvkLookup("sleutel", "https://kvk.test", fetcher)("12345678")).toEqual({
      state: "found",
      name: "De Wit Licht B.V.",
      addressLine: "Kade 12a 2",
      postalCode: "3011AB",
      city: "Rotterdam",
    });
    expect(seen).toEqual({ url: "https://kvk.test/12345678", key: "sleutel" });
  });

  it("tells a number the KvK does not know from a KvK that cannot be reached", async () => {
    expect(await kvkLookup("k", "https://kvk.test", answer(404))("12345678")).toEqual({ state: "notFound" });
    expect(await kvkLookup("k", "https://kvk.test", answer(500))("12345678")).toEqual({ state: "unavailable" });
    const broken = (async () => {
      throw new Error("net");
    }) as unknown as typeof fetch;
    expect(await kvkLookup("k", "https://kvk.test", broken)("12345678")).toEqual({ state: "unavailable" });
  });
});
