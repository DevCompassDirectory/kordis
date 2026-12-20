// The KvK, for a Dutch number (H2 4, DATABASE 12, ARCHITECTUUR 3.43). The Basisprofiel of the KvK API:
// GET {base}/{kvkNumber} with the header apikey. Without a key (KVK_API_KEY not set at Supabase, as long
// as the link with the KvK is not there) the answer is "unavailable", and nothing blocks (H2 5).
export const kvkProductionBase = "https://api.kvk.nl/api/v1/basisprofielen";

export type KvkResult =
  | { state: "found"; name: string; addressLine: string | null; postalCode: string | null; city: string | null }
  | { state: "notFound" }
  | { state: "unavailable" };

interface KvkAddress {
  type?: string;
  straatnaam?: string;
  huisnummer?: number;
  huisletter?: string;
  huisnummerToevoeging?: string;
  postcode?: string;
  plaats?: string;
}

interface Basisprofiel {
  naam?: string;
  statutaireNaam?: string;
  _embedded?: { hoofdvestiging?: { adressen?: KvkAddress[] } };
}

/** The visiting address first; else the first there is. */
function pickAddress(addresses: KvkAddress[] = []): KvkAddress | null {
  return addresses.find((a) => /bezoek/i.test(a.type ?? "")) ?? addresses[0] ?? null;
}

export type KvkLookup = (number: string) => Promise<KvkResult>;

export function kvkLookup(apiKey: string | undefined, base: string = kvkProductionBase, fetcher: typeof fetch = fetch): KvkLookup {
  return async (number) => {
    if (!apiKey || !/^\d{8}$/.test(number)) return { state: "unavailable" };
    let response: Response;
    try {
      response = await fetcher(`${base}/${number}`, { headers: { apikey: apiKey, accept: "application/json" }, signal: AbortSignal.timeout(8000) });
    } catch {
      return { state: "unavailable" };
    }
    if (response.status === 404) return { state: "notFound" };
    if (!response.ok) return { state: "unavailable" };
    try {
      const body = (await response.json()) as Basisprofiel;
      const name = (body.naam || body.statutaireNaam || "").trim();
      if (!name) return { state: "unavailable" };
      const address = pickAddress(body._embedded?.hoofdvestiging?.adressen);
      const street = address?.straatnaam
        ? [address.straatnaam, [address.huisnummer, address.huisletter].filter(Boolean).join(""), address.huisnummerToevoeging].filter(Boolean).join(" ")
        : null;
      return { state: "found", name, addressLine: street, postalCode: address?.postcode ?? null, city: address?.plaats ?? null };
    } catch {
      return { state: "unavailable" };
    }
  };
}
