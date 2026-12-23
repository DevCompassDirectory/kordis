// Tekenen (D3, G2, ARCHITECTUUR 3.73). D3 reads through get-signing-by-token, with the link; G2 and the page
// in the app through my_signing and signing_document, with the session. Signing and declining go through
// submit-signature, a reminder through remind-signature. The browser writes no signature itself.
import { callWithSession } from "~/core/auth/session";
import { callFunction, type FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type SigningStatus = "awaiting_signature" | "signed" | "withdrawn" | "expired";
export type DocumentKind = "agreement" | "standing_agreement";

export interface Signer {
  requestId: string;
  name: string;
  signedAt: string | null;
  declinedAt: string | null;
}

export interface SigningDocument {
  requestId: string;
  documentId: string;
  kind: DocumentKind;
  title: string;
  orgName: string;
  projectName: string | null;
  agreementName: string | null;
  bodyMd: string;
  fileHash: string;
  status: SigningStatus;
  signerName: string;
  signerEmail: string;
  expiresAt: string;
  askedAt: string;
  signedAt: string | null;
  declinedAt: string | null;
  declineReason?: string | null;
  withdrawnAt: string | null;
  hasSignedCopy: boolean;
  signers: Signer[];
  /** In the app only: is this the request of the one signed in, and may he remind. */
  mine?: boolean;
  canRemind?: boolean;
  filePath?: string;
}

export type SignLink =
  | { state: "open"; signing: SigningDocument; fileUrl: string | null }
  | { state: "expired"; sender: string | null }
  | { state: "blocked" }
  | { state: "invalid" };

export async function viewSigning(token: string): Promise<FunctionResult<SignLink>> {
  return callFunction<SignLink>("get-signing-by-token", { token });
}

export async function fetchSigningDocument(requestId: string): Promise<SigningDocument | null> {
  const { data, error } = await client().rpc("signing_document" as never, { p_request: requestId } as never);
  if (error) throw error;
  return (data as SigningDocument | null) ?? null;
}

/** Who signs: with the link (token) or signed in (requestId). */
export type Signee = { token: string } | { requestId: string };

export function signDocument(who: Signee, name: string, documentHash: string): Promise<FunctionResult<{ signedAt: string; complete: boolean }>> {
  const body = { ...who, action: "sign", name, documentHash };
  return "token" in who ? callFunction("submit-signature", body) : callWithSession("submit-signature", body);
}

export function declineDocument(who: Signee, reason: string): Promise<FunctionResult<{ declined: true }>> {
  const body = { ...who, action: "decline", reason };
  return "token" in who ? callFunction("submit-signature", body) : callWithSession("submit-signature", body);
}

export function remindSignature(requestId: string): Promise<FunctionResult<{ mailed: boolean }>> {
  return callWithSession("remind-signature", { requestId });
}

export interface SigningRow {
  requestId: string;
  kind: DocumentKind;
  title: string;
  from: string;
  projectName: string | null;
  agreementName: string | null;
  askedAt: string;
  expiresAt: string;
  status: SigningStatus;
  signedAt?: string | null;
  declinedAt?: string | null;
  canRemind?: boolean;
  withdrawn?: boolean;
}

export interface MySigning {
  mine: SigningRow[];
  others: SigningRow[];
  signed: SigningRow[];
  otherOrg: string | null;
}

export async function fetchMySigning(orgId: string): Promise<MySigning> {
  const { data, error } = await client().rpc("my_signing" as never, { p_org: orgId } as never);
  if (error) throw error;
  const d = (data as MySigning | null) ?? { mine: [], others: [], signed: [], otherOrg: null };
  return { mine: d.mine ?? [], others: d.others ?? [], signed: d.signed ?? [], otherOrg: d.otherOrg ?? null };
}

/** Opens the file in a new tab with a link that holds a minute; the signed copy when there is one. */
export async function openSigningFile(path: string): Promise<void> {
  const opened = window.open("", "_blank");
  const { data, error } = await client().storage.from("documents").createSignedUrl(path, 60);
  if (error || !data) {
    opened?.close();
    throw error ?? new Error("no link");
  }
  if (opened) opened.location.href = data.signedUrl;
  else window.location.assign(data.signedUrl);
}

/** The words for the kind of a document (D3 3). */
export function kindKey(kind: DocumentKind) {
  return kind === "agreement" ? ("sign.kind.agreement" as const) : ("sign.kind.standing" as const);
}
