// What only a function may do with the users of Supabase, with the key with all rights (CLAUDE.md:
// that key never leaves the function). And the check that a call comes from us, for invite-pilot and the
// daily run.
import { bearer } from "./session.ts";

export type CreatedUser = { ok: true; id: string } | { ok: false; reason: "exists" | "weak" | "failed" };
export type CreateConfirmedUser = (email: string, password: string) => Promise<CreatedUser>;
export type DeleteUser = (id: string) => Promise<void>;

/**
 * A user whose address counts as confirmed: the link in the mail is the proof (D00 4). Supabase sends
 * no mail for this.
 */
export function confirmedUserCreator(url: string, serviceKey: string, doFetch: typeof fetch = fetch): CreateConfirmedUser {
  return async (email, password) => {
    const response = await doFetch(`${url}/auth/v1/admin/users`, {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, email_confirm: true }),
    });
    const body = (await response.json().catch(() => ({}))) as { id?: string; error_code?: string; code?: string };
    if (response.ok && body.id) return { ok: true, id: body.id };
    const code = body.error_code ?? body.code ?? "";
    if (code === "email_exists" || code === "user_already_exists") return { ok: false, reason: "exists" };
    if (code === "weak_password") return { ok: false, reason: "weak" };
    return { ok: false, reason: "failed" };
  };
}

export function userDeleter(url: string, serviceKey: string, doFetch: typeof fetch = fetch): DeleteUser {
  return async (id) => {
    await doFetch(`${url}/auth/v1/admin/users/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    });
  };
}

/**
 * Takes a user away with GoTrue, softly (DATABASE 3.2, step 2.18): the account can no longer sign in and
 * its address is freed, but the row stays, so that bookings, dossiers and signatures keep their person.
 * A user that is already gone (404, a second night after an earlier try) counts as done. Throws when GoTrue
 * says no otherwise.
 */
export function userSoftDeleter(url: string, serviceKey: string, doFetch: typeof fetch = fetch): DeleteUser {
  return async (id) => {
    const response = await doFetch(`${url}/auth/v1/admin/users/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ should_soft_delete: true }),
    });
    if (!response.ok && response.status !== 404) throw new Error(`auth soft delete: ${response.status}`);
  };
}

/** Whether a call carries the given secret as its bearer token. Compared in constant time. */
export function hasSecret(authorization: string | null, secret: string): boolean {
  const given = bearer(authorization);
  if (!given || !secret) return false;
  const a = new TextEncoder().encode(given);
  const b = new TextEncoder().encode(secret);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/** Whether a call carries the key with all rights: only we have it. Compared in constant time. */
export function isServiceCall(authorization: string | null, serviceKey: string): boolean {
  return hasSecret(authorization, serviceKey);
}
