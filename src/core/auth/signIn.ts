// Logging in, asking for a link and choosing a new password (C1, C5, C6; ARCHITECTUUR 3.38). Every
// failure becomes one reason, so a page never says whether an address has an account.
import { getSupabase } from "~/core/data/supabase";
import { href } from "~/core/routing/paths";
import { fetchMemberships, pickActiveParty, readRemembered } from "./activeParty";

/** How long Supabase blocks logging in after too many attempts, as set there: five minutes. */
export const loginBlockMinutes = 5;
/** How long before another link can be asked for: Supabase allows one per 60 seconds. */
export const resetBlockMinutes = 1;

export type SignInResult = { ok: true; userId: string } | { ok: false; reason: "wrong" | "unconfirmed" | "tooMany" | "failed" };

interface AuthErrorLike {
  code?: string;
  status?: number;
}

function tooMany(error: AuthErrorLike): boolean {
  return error.status === 429 || error.code === "over_request_rate_limit" || error.code === "over_email_send_rate_limit";
}

export async function signInWithPassword(email: string, password: string): Promise<SignInResult> {
  const client = getSupabase();
  if (!client) return { ok: false, reason: "failed" };
  try {
    const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (!error && data.user) return { ok: true, userId: data.user.id };
    if (error && tooMany(error)) return { ok: false, reason: "tooMany" };
    if (error?.code === "email_not_confirmed") return { ok: false, reason: "unconfirmed" };
    // Unknown address and wrong password are one answer (C1 5): Supabase gives invalid_credentials for both.
    if (error && (error.code === "invalid_credentials" || error.status === 400)) return { ok: false, reason: "wrong" };
    return { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}

export type ResetRequestResult = { ok: true } | { ok: false; reason: "tooMany" | "failed" };

/** Ask for a link. The answer is the same for an address with and without an account (C5). */
export async function requestPasswordReset(email: string): Promise<ResetRequestResult> {
  const client = getSupabase();
  if (!client) return { ok: false, reason: "failed" };
  try {
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}${href("resetPassword")}`,
    });
    if (!error) return { ok: true };
    if (tooMany(error)) return { ok: false, reason: "tooMany" };
    return { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}

/** Check the link of the mail (C6). Expired, used, or wrong are one answer. */
export async function verifyResetLink(tokenHash: string): Promise<boolean> {
  const client = getSupabase();
  if (!client || !/^[A-Za-z0-9_-]{8,200}$/.test(tokenHash)) return false;
  try {
    const { error } = await client.auth.verifyOtp({ type: "recovery", token_hash: tokenHash });
    return !error;
  } catch {
    return false;
  }
}

/** The link in the mail to confirm an address (C4), also a new address (H1, 0.8). Works on another device too: it carries a token_hash. */
export async function verifyEmailLink(tokenHash: string, kind: "signup" | "email_change" = "signup"): Promise<boolean> {
  const client = getSupabase();
  if (!client || !/^[A-Za-z0-9_-]{8,200}$/.test(tokenHash)) return false;
  try {
    const { error } = await client.auth.verifyOtp({ type: kind, token_hash: tokenHash });
    return !error;
  } catch {
    return false;
  }
}

/** Seconds before Stuur de mail opnieuw works again: the limit of Supabase (C4 5). */
export const resendSeconds = 60;

export type ResendResult = "sent" | "tooMany" | "failed";

/** Stuur de mail opnieuw: Supabase makes a new link and asks auth-email to send it (ARCHITECTUUR 3.39). */
export async function resendConfirmation(email: string): Promise<ResendResult> {
  const client = getSupabase();
  if (!client) return "failed";
  try {
    const { error } = await client.auth.resend({ type: "signup", email });
    if (!error) return "sent";
    return error.status === 429 || error.code === "over_email_send_rate_limit" ? "tooMany" : "failed";
  } catch {
    return "failed";
  }
}

export type SavePasswordResult = { ok: true } | { ok: false; reason: "weak" | "expired" | "failed" };

/** Save the new password and end every other session of the account (C6 4). */
export async function saveNewPassword(password: string): Promise<SavePasswordResult> {
  const client = getSupabase();
  if (!client) return { ok: false, reason: "failed" };
  try {
    const { error } = await client.auth.updateUser({ password });
    if (error) {
      if (error.code === "weak_password" || error.code === "same_password") return { ok: false, reason: "weak" };
      if (error.status === 401 || error.code === "session_not_found" || error.code === "session_expired") return { ok: false, reason: "expired" };
      return { ok: false, reason: "failed" };
    }
    await client.auth.signOut({ scope: "others" });
    return { ok: true };
  } catch {
    return { ok: false, reason: "failed" };
  }
}

/** The passport (F1) is not built yet: until it is, a sole trader starts at E1 too (ARCHITECTUUR 3.38). */
const passportBuilt = false;

/** The start of a company you work for: E1 for a company, the passport (F1) for a sole trader. */
export function startOfParty(party: { kind: string } | null): string {
  return party?.kind === "sole_trader" && passportBuilt ? href("passport") : href("start");
}

/** The start of someone: E1 for a company, the passport (F1) for a sole trader (C1 2). */
export async function startFor(userId: string): Promise<string> {
  try {
    return startOfParty(pickActiveParty(await fetchMemberships(userId), readRemembered()));
  } catch {
    return href("start");
  }
}
