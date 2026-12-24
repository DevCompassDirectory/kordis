import {
  type PublicModule,
  fetchPublicModules,
} from "~/core/data/publicModules";
import { formatMoney } from "~/core/i18n/format";

/**
 * The price of the core when modules cannot be read while building (A08 5). A test compares it
 * with migration 0067, so the two cannot drift apart.
 */
export const FALLBACK_CORE_MONTH_CENTS = 4950;

/**
 * The price of every module besides the core (DATABASE 3.4). Modules that are not public cannot be
 * read without a session, so the site knows it from here. A test compares it with migration 0007.
 */
export const MODULE_MONTH_CENTS = 2500;

/** The yearly plan has no column in modules: twelve months for the price of ten (A08 10). */
export const YEAR_MONTHS_PAID = 10;

export function yearCents(monthCents: number): number {
  return monthCents * YEAR_MONTHS_PAID;
}

export interface SitePrices {
  coreMonthCents: number;
  coreYearCents: number;
  /** What one module costs a month: from a public module when there is one, else the amount above. */
  moduleMonthCents: number;
  /** The public modules besides the core. Empty until one is public: then there is no line at all. */
  modules: Array<{ key: string; name: string; monthlyPriceCents: number }>;
  /** Whether the price came from modules, or from the fallback above. */
  source: "modules" | "fallback";
}

export const fallbackPrices: SitePrices = {
  coreMonthCents: FALLBACK_CORE_MONTH_CENTS,
  coreYearCents: yearCents(FALLBACK_CORE_MONTH_CENTS),
  moduleMonthCents: MODULE_MONTH_CENTS,
  modules: [],
  source: "fallback",
};

/** The prices of the site from the public rows of modules. Without a core row, the fallback. */
export function pricesFrom(rows: PublicModule[] | null): SitePrices {
  const core = rows?.find((row) => row.key === "core");
  if (!rows || !core) return fallbackPrices;
  const others = rows.filter((row) => row.key !== "core");
  return {
    coreMonthCents: core.monthlyPriceCents,
    coreYearCents: yearCents(core.monthlyPriceCents),
    moduleMonthCents: others[0]?.monthlyPriceCents ?? MODULE_MONTH_CENTS,
    modules: rows
      .filter((row) => row.key !== "core")
      .map(({ key, name, monthlyPriceCents }) => ({
        key,
        name,
        monthlyPriceCents,
      })),
    source: "modules",
  };
}

/** For the loader of a page that shows a price: read while the page is built in advance. */
export async function loadSitePrices(): Promise<SitePrices> {
  return pricesFrom(await fetchPublicModules());
}

/** How much less a year costs than twelve months, in whole percent: 495 against 12 x 49,50 is 17. */
export function yearDiscountPercent(prices: SitePrices): number {
  const twelve = prices.coreMonthCents * 12;
  return Math.max(
    0,
    Math.round(((twelve - prices.coreYearCents) / twelve) * 100),
  );
}

/** The amounts as the texts want them: {price}, {yearPrice}, {modulePrice} and {percent}. */
export function priceValues(prices: SitePrices) {
  return {
    price: formatMoney(prices.coreMonthCents, { whole: true }),
    yearPrice: formatMoney(prices.coreYearCents, { whole: true }),
    modulePrice: formatMoney(prices.moduleMonthCents, { whole: true }),
    percent: String(yearDiscountPercent(prices)),
  };
}
