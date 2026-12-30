import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { fetchPublicModules, fetchPublicTiers } from "~/core/data/publicModules";
import { FALLBACK_TIERS, MODULE_MONTH_CENTS, fallbackPrices, priceValues, pricesFrom, tierFor, yearCents, yearDiscountPercent } from "./pricing";

const read = (name: string) => readFileSync(new URL(`../../supabase/migrations/${name}`, import.meta.url), "utf8");

/** The rows of migration 0116: key, limit, price. */
function seedTiers() {
  return [...read("0116_core_tiers.sql").matchAll(/\('(\w+)',\s*(\d+|null),\s*(\d+),\s*\d+\)/g)].map((match) => ({
    key: match[1],
    maxPeople: match[2] === "null" ? null : Number(match[2]),
    monthCents: Number(match[3]),
  }));
}

/** The prices of the modules in 0007, without the rows that 0067 removes. */
function seedModules() {
  const gone = [...read("0067_core_price.sql").matchAll(/delete from modules where key = '(\w+)'/g)].map((match) => match[1]);
  return [...read("0007_modules.sql").matchAll(/\('(\w+)',\s*'[^']*',\s*(\d+),\s*(true|false),\s*(true|false),\s*\d+\)/g)]
    .map((match) => ({ key: match[1]!, cents: Number(match[2]), public: match[4] === "true" }))
    .filter((row) => !gone.includes(row.key));
}

const rows = [
  { key: "small", maxPeople: 10, monthlyPriceCents: 3000 },
  { key: "medium", maxPeople: 40, monthlyPriceCents: 8000 },
  { key: "large", maxPeople: null, monthlyPriceCents: 15000 },
];

describe("the prices of the site", () => {
  it("falls back on the same tiers as migration 0116, and the same module price as 0007", () => {
    expect(seedTiers()).toEqual(FALLBACK_TIERS);
    expect(fallbackPrices.tiers.map((t) => t.yearCents)).toEqual([29000, 79000, 149000]);
    expect(yearCents(2900)).toBe(2900 * 10);
    const modules = seedModules();
    expect(modules.filter((row) => row.public).map((row) => row.key)).toEqual(["core"]);
    for (const row of modules.filter((row) => row.key !== "core")) expect(row.cents).toBe(MODULE_MONTH_CENTS);
  });

  it("takes the tiers from core_tiers, and the other public modules besides them", () => {
    const prices = pricesFrom(rows, [
      { key: "core", name: "Mensen en dossiers", monthlyPriceCents: 4950, isAvailable: true },
      { key: "hours", name: "Uren en facturatie", monthlyPriceCents: 2600, isAvailable: false },
    ]);
    expect(prices.source).toBe("database");
    expect(prices.tiers.map((t) => [t.key, t.maxPeople, t.monthCents, t.yearCents])).toEqual([
      ["small", 10, 3000, 30000],
      ["medium", 40, 8000, 80000],
      ["large", null, 15000, 150000],
    ]);
    expect(prices.modules).toEqual([{ key: "hours", name: "Uren en facturatie", monthlyPriceCents: 2600 }]);
    expect(prices.moduleMonthCents).toBe(2600);
  });

  it("falls back when nothing could be read, or a tier is missing", () => {
    expect(pricesFrom(null)).toBe(fallbackPrices);
    expect(pricesFrom([])).toBe(fallbackPrices);
    expect(pricesFrom(rows.slice(0, 2))).toBe(fallbackPrices);
  });

  it("finds the tier for a number of people, the limit itself included", () => {
    const { tiers } = fallbackPrices;
    expect([1, 10, 11, 50, 51, 500].map((n) => tierFor(tiers, n).key)).toEqual(["small", "small", "medium", "medium", "large", "large"]);
  });

  it("writes the amounts as the texts want them, with the cheapest tier as the price", () => {
    const values = priceValues(fallbackPrices);
    expect(values.price.replace(/\s/g, " ")).toBe("€ 29");
    expect(values.yearPrice.replace(/\s/g, " ")).toBe("€ 290");
    expect(values.modulePrice.replace(/\s/g, " ")).toBe("€ 25");
    expect(values.percent).toBe("17");
    expect(yearDiscountPercent()).toBe(17);
  });
});

describe("fetchPublicTiers", () => {
  const access = { url: "https://example.supabase.co/", publishableKey: "sb_publishable_test" };

  it("reads the tiers without a session, with only the publishable key", async () => {
    const doFetch = vi.fn(async () =>
      Response.json([
        { key: "small", max_people: 10, monthly_price_cents: 2900 },
        { key: "large", max_people: null, monthly_price_cents: 14900 },
      ]),
    );
    expect(await fetchPublicTiers(access, doFetch)).toEqual([
      { key: "small", maxPeople: 10, monthlyPriceCents: 2900 },
      { key: "large", maxPeople: null, monthlyPriceCents: 14900 },
    ]);
    const [url, init] = doFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://example.supabase.co/rest/v1/core_tiers?select=key,max_people,monthly_price_cents&order=sort_order");
    expect(init.headers).toEqual({ apikey: "sb_publishable_test" });
  });

  it("gives null without names, on an error, or on an empty or wrong answer", async () => {
    expect(await fetchPublicTiers({ url: undefined, publishableKey: undefined }, vi.fn())).toBeNull();
    expect(
      await fetchPublicTiers(
        access,
        vi.fn(async () => new Response("no", { status: 500 })),
      ),
    ).toBeNull();
    expect(
      await fetchPublicTiers(
        access,
        vi.fn(async () => Response.json([])),
      ),
    ).toBeNull();
    expect(
      await fetchPublicTiers(
        access,
        vi.fn(async () => Response.json({ message: "x" })),
      ),
    ).toBeNull();
  });
});

describe("fetchPublicModules", () => {
  const access = {
    url: "https://example.supabase.co/",
    publishableKey: "sb_publishable_test",
  };

  it("reads the public rows without a session, with only the publishable key", async () => {
    const doFetch = vi.fn(async () =>
      Response.json([
        {
          key: "core",
          name: { nl: "Mensen en dossiers" },
          monthly_price_cents: 3950,
          is_available: true,
        },
      ]),
    );
    expect(await fetchPublicModules(access, doFetch)).toEqual([
      {
        key: "core",
        name: "Mensen en dossiers",
        monthlyPriceCents: 3950,
        isAvailable: true,
      },
    ]);
    const [url, init] = doFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://example.supabase.co/rest/v1/modules?select=key,name,monthly_price_cents,is_available&order=sort_order");
    expect(init.headers).toEqual({ apikey: "sb_publishable_test" });
  });

  it("gives null without names, on an error, or on an answer that is not a list", async () => {
    expect(await fetchPublicModules({ url: undefined, publishableKey: undefined }, vi.fn())).toBeNull();
    expect(
      await fetchPublicModules(
        access,
        vi.fn(async () => new Response("no", { status: 500 })),
      ),
    ).toBeNull();
    expect(
      await fetchPublicModules(
        access,
        vi.fn(async () => Response.json({ message: "x" })),
      ),
    ).toBeNull();
    expect(
      await fetchPublicModules(
        access,
        vi.fn(async () => {
          throw new Error("offline");
        }),
      ),
    ).toBeNull();
  });
});
