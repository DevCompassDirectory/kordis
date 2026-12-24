import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { fetchPublicModules } from "~/core/data/publicModules";
import {
  FALLBACK_CORE_MONTH_CENTS,
  MODULE_MONTH_CENTS,
  yearDiscountPercent,
  fallbackPrices,
  priceValues,
  pricesFrom,
  yearCents,
} from "./pricing";

const read = (name: string) =>
  readFileSync(new URL(`../../supabase/migrations/${name}`, import.meta.url), "utf8");
const migration = read("0007_modules.sql");
const corePrice = read("0067_core_price.sql");

/** The rows of migration 0007: key, price, available, public. With 0067: the core 4950, no Planning. */
function seed() {
  const price = /update modules set monthly_price_cents = (\d+) where key = 'core'/.exec(corePrice);
  const gone = [...corePrice.matchAll(/delete from modules where key = '(\w+)'/g)].map((match) => match[1]);
  return [
    ...migration.matchAll(
      /\('(\w+)',\s*'[^']*',\s*(\d+),\s*(true|false),\s*(true|false),\s*\d+\)/g,
    ),
  ].map((match) => ({
    key: match[1]!,
    cents: Number(match[2]),
    available: match[3] === "true",
    public: match[4] === "true",
  }))
    .filter((row) => !gone.includes(row.key))
    .map((row) => (row.key === "core" && price ? { ...row, cents: Number(price[1]) } : row));
}

describe("the prices of the site", () => {
  it("falls back on the same price as the core in migrations 0007 and 0067", () => {
    const rows = seed();
    expect(rows).toHaveLength(7);
    expect(rows.map((row) => row.key)).not.toContain("planning");
    expect(rows.find((row) => row.key === "core")).toEqual({
      key: "core",
      cents: FALLBACK_CORE_MONTH_CENTS,
      available: true,
      public: true,
    });
    expect(rows.filter((row) => row.public).map((row) => row.key)).toEqual([
      "core",
    ]);
    expect(fallbackPrices.coreYearCents).toBe(49500);
    expect(yearCents(4950)).toBe(4950 * 10);
    for (const row of rows.filter((row) => row.key !== "core"))
      expect(row.cents).toBe(MODULE_MONTH_CENTS);
  });

  it("takes the price of the core from modules, and the other public modules besides it", () => {
    const prices = pricesFrom([
      {
        key: "core",
        name: "Mensen en dossiers",
        monthlyPriceCents: 4200,
        isAvailable: true,
      },
      {
        key: "planning",
        name: "Planning",
        monthlyPriceCents: 2500,
        isAvailable: false,
      },
    ]);
    expect(prices.source).toBe("modules");
    expect(prices.coreMonthCents).toBe(4200);
    expect(prices.coreYearCents).toBe(42000);
    expect(prices.modules).toEqual([
      { key: "planning", name: "Planning", monthlyPriceCents: 2500 },
    ]);
    expect(prices.moduleMonthCents).toBe(2500);
  });

  it("falls back when nothing could be read, or the core is missing", () => {
    expect(pricesFrom(null)).toBe(fallbackPrices);
    expect(pricesFrom([])).toBe(fallbackPrices);
  });

  it("writes the amounts as the texts want them", () => {
    const values = priceValues(fallbackPrices);
    expect(values.price.replace(/\s/g, " ")).toBe("€ 49,50");
    expect(values.yearPrice.replace(/\s/g, " ")).toBe("€ 495");
    expect(values.modulePrice.replace(/\s/g, " ")).toBe("€ 25");
    expect(values.percent).toBe("17");
    expect(
      yearDiscountPercent({ ...fallbackPrices, coreYearCents: 49500 * 2 }),
    ).toBe(0);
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
    const [url, init] = doFetch.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe(
      "https://example.supabase.co/rest/v1/modules?select=key,name,monthly_price_cents,is_available&order=sort_order",
    );
    expect(init.headers).toEqual({ apikey: "sb_publishable_test" });
  });

  it("gives null without names, on an error, or on an answer that is not a list", async () => {
    expect(
      await fetchPublicModules(
        { url: undefined, publishableKey: undefined },
        vi.fn(),
      ),
    ).toBeNull();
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
