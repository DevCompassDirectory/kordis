// De tab Buitenland (E4.3, DOSSIER 9, ARCHITECTUUR 3.74): per country the rules with their source, the
// questions, and per person the items, read through project_abroad. Herinner goes through
// remind-country-item; answering and Is geregeld through the database functions in core.
import { callWithSession } from "~/core/auth/session";
import {
  type CountryItem,
  type CountryOverview,
  itemFrom,
  overviewFrom,
} from "~/core/data/abroad";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export interface AbroadPerson {
  bookingId: string;
  name: string;
  state: "draft" | "sent" | "accepted" | "declined" | "cancelled" | "expired";
  countryCode: string;
  startsOn: string;
  items: CountryItem[];
  answers: Record<string, boolean>;
}

export interface ProjectAbroad {
  active: boolean;
  countries: CountryOverview[];
  people: AbroadPerson[];
}

type Raw = Record<string, unknown>;

export function projectAbroadFrom(raw: unknown): ProjectAbroad | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  return {
    active: r.active === true,
    countries: (Array.isArray(r.countries) ? r.countries : [])
      .map(overviewFrom)
      .filter((c): c is CountryOverview => c !== null),
    people: (Array.isArray(r.people) ? (r.people as Raw[]) : []).map((p) => ({
      bookingId: String(p.bookingId),
      name: String(p.name ?? ""),
      state: String(p.state) as AbroadPerson["state"],
      countryCode: String(p.countryCode ?? ""),
      startsOn: String(p.startsOn ?? ""),
      items: (Array.isArray(p.items) ? (p.items as Raw[]) : []).map(itemFrom),
      answers:
        p.answers && typeof p.answers === "object"
          ? (p.answers as Record<string, boolean>)
          : {},
    })),
  };
}

export async function fetchProjectAbroad(
  projectId: string,
): Promise<ProjectAbroad | null> {
  const { data, error } = await client().rpc(
    "project_abroad" as never,
    { p_project: projectId } as never,
  );
  if (error) throw error;
  return projectAbroadFrom(data);
}

export function remindCountryItem(
  itemId: string,
): Promise<FunctionResult<{ mailed: boolean }>> {
  return callWithSession("remind-country-item", { itemId });
}

/** The items of the zzp'er and those of the company apart: the company marks its own as done. */
export const workerItems = (items: CountryItem[]) =>
  items.filter((i) => i.responsible === "worker");
export const ownItems = (items: CountryItem[]) =>
  items.filter((i) => i.responsible === "hiring_org");
