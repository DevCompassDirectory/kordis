import { type PublicModule, type PublicTier, fetchPublicModules, fetchPublicTiers } from "~/core/data/publicModules";
import { formatMoney } from "~/core/i18n/format";

/** The keys of the tiers, in their order (A08 3, migration 0116). */
export const tierKeys = ["small", "medium", "large"] as const;
export type TierKey = (typeof tierKeys)[number];

export interface Tier {
  key: TierKey;
  /** Up to how many people on a shift in a month; null for the top tier. */
  maxPeople: number | null;
  monthCents: number;
  yearCents: number;
}

/**
 * The tiers when core_tiers cannot be read while building (A08 5). A test compares them with migration 0116,
 * so the two cannot drift apart.
 */
export const FALLBACK_TIERS: ReadonlyArray<{ key: TierKey; maxPeople: number | null; monthCents: number }> = [
  { key: "small", maxPeople: 10, monthCents: 2900 },
  { key: "medium", maxPeople: 50, monthCents: 7900 },
  { key: "large", maxPeople: null, monthCents: 14900 },
];

/**
 * The price of every module besides the core (DATABASE 3.4). Modules that are not public cannot be
 * read without a session, so the site knows it from here. A test compares it with migration 0007.
 */
export const MODULE_MONTH_CENTS = 2500;

/** The yearly plan has no column: twelve months of a tier for the price of ten (A08 3). */
export const YEAR_MONTHS_PAID = 10;

export function yearCents(monthCents: number): number {
  return monthCents * YEAR_MONTHS_PAID;
}

export interface SitePrices {
  /** The three tiers of the core, cheapest first. */
  tiers: Tier[];
  /** What one module costs a month: from a public module when there is one, else the amount above. */
  moduleMonthCents: number;
  /** The public modules besides the core. Empty until one is public: then there is no line at all. */
  modules: Array<{ key: string; name: string; monthlyPriceCents: number }>;
  /** Whether the tiers came from the database, or from the fallback above. */
  source: "database" | "fallback";
}

function tier(key: TierKey, maxPeople: number | null, monthCents: number): Tier {
  return { key, maxPeople, monthCents, yearCents: yearCents(monthCents) };
}

export const fallbackPrices: SitePrices = {
  tiers: FALLBACK_TIERS.map((row) => tier(row.key, row.maxPeople, row.monthCents)),
  moduleMonthCents: MODULE_MONTH_CENTS,
  modules: [],
  source: "fallback",
};

/** Only the three known tiers, each once, in their order. Anything else and the fallback holds. */
function tiersFrom(rows: PublicTier[]): Tier[] | null {
  const known = tierKeys.map((key) => rows.find((row) => row.key === key));
  if (known.some((row) => !row)) return null;
  return known.map((row) => tier(row!.key as TierKey, row!.maxPeople, row!.monthlyPriceCents));
}

/** The prices of the site from core_tiers and the public rows of modules. Without the tiers, the fallback. */
export function pricesFrom(tierRows: PublicTier[] | null, moduleRows: PublicModule[] | null = null): SitePrices {
  const tiers = tierRows ? tiersFrom(tierRows) : null;
  if (!tiers) return fallbackPrices;
  const others = (moduleRows ?? []).filter((row) => row.key !== "core");
  return {
    tiers,
    moduleMonthCents: others[0]?.monthlyPriceCents ?? MODULE_MONTH_CENTS,
    modules: others.map(({ key, name, monthlyPriceCents }) => ({ key, name, monthlyPriceCents })),
    source: "database",
  };
}

/** For the loader of a page that shows a price: read while the page is built in advance. */
export async function loadSitePrices(): Promise<SitePrices> {
  const [tiers, modules] = await Promise.all([fetchPublicTiers(), fetchPublicModules()]);
  return pricesFrom(tiers, modules);
}

/** The tier for so many people on a shift in a month: the first whose limit is not below it. */
export function tierFor(tiers: Tier[], people: number): Tier {
  return tiers.find((t) => t.maxPeople === null || people <= t.maxPeople) ?? tiers[tiers.length - 1]!;
}

/** How much less a year costs than twelve months, in whole percent: ten months for twelve is 17. */
export function yearDiscountPercent(): number {
  return Math.round(((12 - YEAR_MONTHS_PAID) / 12) * 100);
}

/** The amounts as the texts want them: {price} is the cheapest tier, the "vanaf" of the site. */
export function priceValues(prices: SitePrices) {
  const cheapest = prices.tiers[0]!;
  return {
    price: formatMoney(cheapest.monthCents, { whole: true }),
    yearPrice: formatMoney(cheapest.yearCents, { whole: true }),
    modulePrice: formatMoney(prices.moduleMonthCents, { whole: true }),
    percent: String(yearDiscountPercent()),
  };
}
