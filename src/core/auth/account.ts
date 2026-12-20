// The account of whoever is signed in (H1, ARCHITECTUUR 3.42). The name and the phone go to profiles,
// as the security of that table allows; the address and the password go to Supabase, and only after the
// current password checked out (H1 Klaar wanneer).
import { getSupabase } from "~/core/data/supabase";
import { href } from "~/core/routing/paths";
import { signInWithPassword } from "./signIn";

export interface Profile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
}

export async function fetchProfile(userId: string): Promise<Profile> {
  const client = getSupabase();
  if (!client) throw new Error("no client");
  const { data, error } = await client.from("profiles").select("first_name, last_name, email, phone").eq("id", userId).single();
  if (error || !data) throw error ?? new Error("no profile");
  return { firstName: data.first_name, lastName: data.last_name, email: data.email, phone: data.phone };
}

export type ProfileField = "first_name" | "last_name" | "phone";

/** Save one field. Saved when the field is left (H1 5): one answer, ok or not. */
export async function saveProfileField(userId: string, field: ProfileField, value: string): Promise<boolean> {
  const client = getSupabase();
  if (!client) return false;
  const clean = value.trim();
  const update = field === "phone" ? { phone: clean || null } : field === "first_name" ? { first_name: clean } : { last_name: clean };
  try {
    const { error } = await client.from("profiles").update(update).eq("id", userId);
    return !error;
  } catch {
    return false;
  }
}

/** A phone number: digits, spaces, + and -, at least six digits. Not required. */
export const phonePattern = /^\+?[0-9 -]{6,20}$/;

/**
 * Check the current password by signing in with it. Wrong gives false and nothing goes further, so
 * someone at an open screen cannot change the address or the password (H1 Klaar wanneer).
 */
export async function checkPassword(email: string, password: string): Promise<"ok" | "wrong" | "tooMany" | "failed"> {
  if (!password) return "wrong";
  const result = await signInWithPassword(email, password);
  if (result.ok) return "ok";
  return result.reason === "unconfirmed" ? "failed" : result.reason;
}

export type ChangeResult = "ok" | "wrong" | "taken" | "tooMany" | "failed";

/** Ask for a new address. It changes only when the link in the mail to the new address is opened (H1 4). */
export async function requestEmailChange(currentEmail: string, password: string, newEmail: string): Promise<ChangeResult> {
  const checked = await checkPassword(currentEmail, password);
  if (checked !== "ok") return checked;
  const client = getSupabase();
  if (!client) return "failed";
  try {
    const { error } = await client.auth.updateUser(
      { email: newEmail.trim().toLowerCase() },
      { emailRedirectTo: `${window.location.origin}${href("settings")}` },
    );
    if (!error) return "ok";
    if (error.code === "email_exists" || error.status === 422) return "taken";
    if (error.status === 429) return "tooMany";
    return "failed";
  } catch {
    return "failed";
  }
}

/** The address that waits for its confirmation, or null (H1 5). Read fresh from Supabase. */
export async function pendingEmail(): Promise<string | null> {
  const client = getSupabase();
  if (!client) return null;
  try {
    const { data } = await client.auth.getUser();
    return data.user?.new_email || null;
  } catch {
    return null;
  }
}

export async function resendEmailChange(newEmail: string): Promise<"sent" | "tooMany" | "failed"> {
  const client = getSupabase();
  if (!client) return "failed";
  try {
    const { error } = await client.auth.resend({ type: "email_change", email: newEmail });
    if (!error) return "sent";
    return error.status === 429 ? "tooMany" : "failed";
  } catch {
    return "failed";
  }
}

/** Wijziging annuleren: the database clears the open change of whoever calls (migration 0016). */
export async function cancelEmailChange(): Promise<boolean> {
  const client = getSupabase();
  if (!client) return false;
  try {
    const { data, error } = await client.rpc("cancel_email_change");
    if (error || !data) return false;
    await client.auth.refreshSession();
    return true;
  } catch {
    return false;
  }
}

/** A new password, after the current one checked out. Other sessions end (H1 4). */
export async function changePassword(email: string, current: string, next: string): Promise<"ok" | "wrong" | "weak" | "tooMany" | "failed"> {
  const checked = await checkPassword(email, current);
  if (checked !== "ok") return checked;
  const client = getSupabase();
  if (!client) return "failed";
  try {
    const { error } = await client.auth.updateUser({ password: next });
    if (error) return error.code === "weak_password" || error.code === "same_password" ? "weak" : "failed";
    await client.auth.signOut({ scope: "others" });
    return "ok";
  } catch {
    return "failed";
  }
}

/** Uitloggen, or Uitloggen op alle apparaten (H1 3). */
export async function signOutFrom(scope: "local" | "global"): Promise<void> {
  await getSupabase()?.auth.signOut({ scope });
}
