// The filters of Netwerk (E10 3): a name, a group, a certificate. Only active people are in the list; an
// open invitation stands apart, an ended relation under Eerder. The certificate filter only knows who
// shares his passport, and says how many do not (E10 3, ARCHITECTUUR 3.64). Favorieten keeps only the favourites
// of the company (E10 10); the order stays that of the name, a favourite never comes to the top.
import type { NetworkRow } from "./network";
import { rowName } from "./network";

export interface NetworkFilter {
  search: string;
  group: string | null;
  certificate: string | null;
  /** Only these relations: the favourites, when the filter Favorieten is on. */
  favourites?: ReadonlySet<string> | null;
}

export const noFilter: NetworkFilter = { search: "", group: null, certificate: null };

export function filterNetwork(rows: NetworkRow[], filter: NetworkFilter): NetworkRow[] {
  const query = filter.search.trim().toLowerCase();
  return rows
    .filter((r) => r.state === "active")
    .filter((r) => !query || [rowName(r), r.businessName ?? ""].some((v) => v.toLowerCase().includes(query)))
    .filter((r) => !filter.group || r.groups.includes(filter.group))
    .filter((r) => !filter.favourites || filter.favourites.has(r.id))
    .filter((r) => !filter.certificate || r.certificates.some((c) => c.typeKey === filter.certificate && c.status !== "expired"))
    .sort((a, b) => rowName(a).localeCompare(rowName(b), "nl"));
}

/** The certificates anyone who shares has: the choices of the filter. */
export function certificateChoices(rows: NetworkRow[]): Array<{ key: string; name: string }> {
  const seen = new Map<string, string>();
  for (const row of rows) for (const c of row.certificates) if (c.typeKey !== "other" && !seen.has(c.typeKey)) seen.set(c.typeKey, c.name);
  return [...seen].map(([key, name]) => ({ key, name })).sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

export const notSharing = (rows: NetworkRow[]) => rows.filter((r) => r.state === "active" && !r.sharesPassport).length;
