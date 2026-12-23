// H7 Gegevens en privacy (step 2.18, FLOWS KE-14, DATABASE 3.2, 3.6 and 3.9). Read through privacy_overview
// (0059_privacy.sql), for the person and the party he works for. Toch niet, and giving or taking back the
// permission to look along, go through the functions of the database; a copy and asking to delete go through
// export-my-data and request-account-deletion. The browser writes no state itself.
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The functions of 0059 are not in the generated types until the migration is on the project. */
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

export const blockerCodes = ["running_job", "open_hiring", "company_owner"] as const;
export const acceptedDocuments = ["terms", "privacy", "dpa", "pilot"] as const;
/** The tables the log names in words (privacy.support.what.*); any other is privacy.support.what.other. */
export const supportSubjects = ["dossiers", "bookings", "documents", "profiles", "organizations"] as const;
/** The most days of one permission, as grant_support_access allows (0002, DATABASE 3.9). */
export const maxSupportDays = 7;

const blockerSchema = z.object({
  code: z.enum(blockerCodes),
  count: z.number().nullish(),
  orgName: z.string().nullish(),
});

const overviewSchema = z.object({
  deletion: z
    .object({
      requestedAt: z.string().nullable(),
      dueAt: z.string().nullable(),
      dueOn: z.string().nullable(),
      deletedAt: z.string().nullable(),
    })
    .nullable(),
  blockers: z.array(blockerSchema),
  accepted: z.array(z.object({ document: z.enum(acceptedDocuments), version: z.string(), acceptedAt: z.string() })),
  sharing: z.array(z.object({ connectionId: z.string(), orgName: z.string(), clientId: z.string() })),
  support: z.object({
    canGrantOrg: z.boolean(),
    orgName: z.string().nullable(),
    // orgName: the company the grant is for, null for his own data.
    active: z.array(
      z.object({
        id: z.string(),
        orgId: z.string().nullable(),
        orgName: z
          .string()
          .nullish()
          .transform((name) => name ?? null),
        validUntil: z.string(),
      }),
    ),
    // The id is text; an older answer gave a number, which must not break the whole page.
    log: z.array(z.object({ id: z.union([z.string(), z.number()]).transform(String), occurredAt: z.string(), subject: z.string() })),
  }),
  copy: z.object({ createdAt: z.string(), until: z.string() }).nullable(),
});

export type Blocker = z.infer<typeof blockerSchema>;
export type PrivacyOverview = z.infer<typeof overviewSchema>;
export type AcceptedRow = PrivacyOverview["accepted"][number];
export type SharingRow = PrivacyOverview["sharing"][number];
export type SupportInfo = PrivacyOverview["support"];
export type CopyInfo = NonNullable<PrivacyOverview["copy"]>;

/** Null: no session. A shape this page does not know is an error, not an empty page. */
export function overviewFrom(raw: unknown): PrivacyOverview | null {
  if (raw === null || raw === undefined) return null;
  return overviewSchema.parse(raw);
}

export async function privacyOverview(orgId: string | null): Promise<PrivacyOverview | null> {
  const { data, error } = await client().rpc("privacy_overview" as never, { p_org: orgId } as never);
  if (error) throw error;
  return overviewFrom(data);
}

export const privacyOverviewKey = (userId: string, orgId: string | null) => ["privacy", userId, orgId] as const;

/** A copy was asked for while this one was there (null: none). */
export type CopyBusy = { since: string | null } | null;

/** After this long without a newer copy, the page stops waiting and says it did not work (H7 5). */
export const copyWaitMs = 2 * 60 * 1000;

/** Made after the moment since (null: there was none), compared as moments, not as text. */
function newerThan(createdAt: string, since: string | null): boolean {
  if (since === null) return true;
  const made = Date.parse(createdAt);
  const before = Date.parse(since);
  // A moment that does not read as one: only the same text counts as the copy from before.
  if (Number.isNaN(made) || Number.isNaN(before)) return createdAt !== since;
  return made > before;
}

/**
 * The copy is being made until a newer one than the one before is there (H7 5). A copy that disappears in
 * the meantime (gone, expired) does not end it: it waits on for a newer one, or until copyWaitMs passes.
 */
export function copyIsBusy(busy: CopyBusy, overview: Pick<PrivacyOverview, "copy"> | null | undefined): boolean {
  if (busy === null || overview === null || overview === undefined) return false;
  const copy = overview.copy;
  return !(copy !== null && newerThan(copy.createdAt, busy.since));
}

/** While a copy is being made, the page asks again every few seconds, until it is there. */
export function usePrivacyOverview(userId: string | null, orgId: string | null, enabled: boolean, busy: CopyBusy = null) {
  return useQuery({
    queryKey: privacyOverviewKey(userId ?? "", orgId),
    queryFn: () => privacyOverview(orgId),
    enabled: enabled && userId !== null,
    refetchInterval: (query) => (copyIsBusy(busy, query.state.data) ? 5000 : false),
  });
}

/** Asked to delete, and not yet carried out: Toch niet still works (DATABASE 3.2). */
export function pendingDeletion(overview: Pick<PrivacyOverview, "deletion">): { dueOn: string } | null {
  const d = overview.deletion;
  return d !== null && d.requestedAt !== null && d.dueOn !== null && d.deletedAt === null ? { dueOn: d.dueOn } : null;
}

/** The key of a row in the log: the table in words, or privacy.support.what.other. */
export function subjectKey(subject: string) {
  return (supportSubjects as readonly string[]).includes(subject)
    ? (`privacy.support.what.${subject}` as `privacy.support.what.${(typeof supportSubjects)[number]}`)
    : ("privacy.support.what.other" as const);
}

// ------------------------------------------------------------------ Toch niet and meekijken
export async function cancelDeletion(): Promise<boolean> {
  try {
    await rpc("cancel_account_deletion", {});
    return true;
  } catch {
    return false;
  }
}

/** For the company when canGrantOrg (only the owner may), otherwise for his own data. 1 to 7 days. */
export async function grantSupport(orgId: string | null, days: number): Promise<boolean> {
  try {
    await rpc("grant_support_access", { target_org: orgId, days });
    return true;
  } catch {
    return false;
  }
}

export async function revokeSupport(grantId: string): Promise<boolean> {
  try {
    await rpc("revoke_support_access", { target_grant: grantId });
    return true;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------ the functions
/** Ok gives the day it is carried out; blocked is conflict with reason blocked, already asked is conflict. */
export function requestDeletion(): Promise<FunctionResult<{ dueOn: string }>> {
  return callWithSession("request-account-deletion", {});
}

/** The copy is made in the background: the answer is busy, a notification and a mail follow. */
export function requestCopy(): Promise<FunctionResult<{ busy: true }>> {
  return callWithSession("export-my-data", {});
}

/** The newest copy, for seven days. Older or none: conflict gone. */
export function fetchLatestCopy(): Promise<FunctionResult<{ url: string; fileName: string; until: string }>> {
  return callWithSession("export-my-data", { latest: true });
}
