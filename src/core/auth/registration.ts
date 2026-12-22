// Registering (C2, C3, ARCHITECTUUR 3.39). During the pilot an account needs an invitation; the link of
// the invitation carries a token, which C3 takes out of the address bar at once and keeps for this tab
// only (C3 8). The mode is equal to the default of register-account; a test keeps the two equal.
import { type FunctionResult, callFunction } from "~/core/data/callFunction";

export type RegistrationMode = "invite_only" | "open";
export const registrationMode: RegistrationMode = "invite_only";

/** The query parameter of the link in the invitation: /registreren/bedrijf?uitnodiging=<token>. */
export const inviteParam = "uitnodiging";
export const inviteKey = "kordis-invite";

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Takes the token out of the address (and out of the history), keeps it for this tab, and gives it. */
export function takeInviteFromAddress(): string | null {
  if (typeof window === "undefined") return null;
  const url = new URL(window.location.href);
  const fromAddress = url.searchParams.get(inviteParam);
  if (fromAddress) {
    storage()?.setItem(inviteKey, fromAddress);
    url.searchParams.delete(inviteParam);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }
  return storage()?.getItem(inviteKey) ?? null;
}

/** D1 hands a pilot invitation to C3: kept for this tab, never in an address (ARCHITECTUUR 3.41). */
export function keepInvite(token: string): void {
  storage()?.setItem(inviteKey, token);
}

export function forgetInvite(): void {
  storage()?.removeItem(inviteKey);
}

/** Whether an invitation is good: its address, the kind of account and whether it is for the pilot, or the code of why not. */
export function checkInvite(token: string): Promise<FunctionResult<{ email: string; kind: "company" | "sole_trader"; pilot: boolean }>> {
  return callFunction("register-account", { action: "check", invite: token });
}

export interface RegisterInput {
  kind: "company" | "sole_trader";
  invite?: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  orgName: string;
  country: "NL" | "BE" | "DE" | "other";
  registrationNumber?: string;
  tradeRegisterNumber?: string;
  vatNumber?: string;
  sector: string;
  acceptTerms: boolean;
  acceptDpa?: boolean;
  acceptPilot?: boolean;
}

export function registerAccount(input: RegisterInput): Promise<FunctionResult<Record<string, never>>> {
  return callFunction("register-account", { action: "register", ...input });
}
