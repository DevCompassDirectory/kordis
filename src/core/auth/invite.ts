// The calls of the invitation page (D1, ARCHITECTUUR 3.41) to accept-org-invite. The token travels in
// the body of the call, never in an address other than the page's own.
import { type FunctionResult, callFunction } from "~/core/data/callFunction";
import { accessToken } from "./session";

/** crew: a crewlid of a supplier, invited from Mijn crew (J13). */
export type InviteRole = "planner" | "project_lead" | "employee" | "crew";

export type InviteViewData =
  | {
      state: "open";
      purpose: "org_invite";
      email: string;
      expiresAt: string;
      role: InviteRole;
      orgName: string;
      inviterName: string;
      hasAccount: boolean;
      /** The roles on the work of a medewerker or a crewlid, by name (O.32). */
      workRoles?: string[];
    }
  | { state: "open"; purpose: "pilot_invite"; email: string; expiresAt: string }
  | { state: "used"; purpose: "org_invite" | "pilot_invite"; usedAt: string }
  | { state: "expired" | "revoked"; purpose: "org_invite" | "pilot_invite"; inviterName?: string | null }
  | { state: "blocked" }
  | { state: "invalid"; purpose?: string };

export function viewInvite(token: string): Promise<FunctionResult<InviteViewData>> {
  return callFunction("accept-org-invite", { action: "view", token });
}

export interface AcceptAccount {
  firstName: string;
  lastName: string;
  password: string;
}

export type AcceptData = { orgId: string; signIn: boolean; email?: string };

/** With a session as that user; without, the account is made on the page (D00 4). */
export async function acceptInvite(token: string, account?: AcceptAccount): Promise<FunctionResult<AcceptData>> {
  const session = account ? null : await accessToken();
  return callFunction("accept-org-invite", { action: "accept", token, ...(account ?? {}) }, { accessToken: session });
}

export function declineInvite(token: string): Promise<FunctionResult<unknown>> {
  return callFunction("accept-org-invite", { action: "decline", token });
}

export function requestNewInvite(token: string): Promise<FunctionResult<unknown>> {
  return callFunction("accept-org-invite", { action: "request", token });
}
