// De tab Documenten (E4.2, ARCHITECTUUR 3.74): the documents of a project, read through project_documents.
// The browser puts the pdf in the bucket documents under the company; request-signature reads it back,
// computes the hash and makes the requests. Herinner goes through remind-signature, Intrekken through
// withdraw-agreement. Nothing about a signature is written from the browser.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type SignerState = "signed" | "declined" | "expired" | "waiting";

export interface DocumentSigner {
  requestId: string;
  name: string;
  state: SignerState;
  signedAt: string | null;
  declineReason: string | null;
  canRemind: boolean;
}

export interface ProjectDocument {
  id: string;
  title: string;
  createdAt: string;
  requiresAll: boolean;
  withdrawnAt: string | null;
  filePath: string;
  signed: number;
  total: number;
  signers: DocumentSigner[];
}

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);
const signerStates: SignerState[] = [
  "signed",
  "declined",
  "expired",
  "waiting",
];

export function documentsFrom(raw: unknown): ProjectDocument[] | null {
  if (!Array.isArray(raw)) return null;
  return (raw as Raw[]).map((d) => ({
    id: String(d.id),
    title: String(d.title ?? ""),
    createdAt: String(d.createdAt),
    requiresAll: d.requiresAll === true,
    withdrawnAt: str(d.withdrawnAt),
    filePath: String(d.filePath ?? ""),
    signed: Number(d.signed ?? 0),
    total: Number(d.total ?? 0),
    signers: (Array.isArray(d.signers) ? (d.signers as Raw[]) : []).map(
      (s) => ({
        requestId: String(s.requestId),
        name: String(s.name ?? ""),
        state: signerStates.includes(s.state as SignerState)
          ? (s.state as SignerState)
          : "waiting",
        signedAt: str(s.signedAt),
        declineReason: str(s.declineReason),
        canRemind: s.canRemind === true,
      }),
    ),
  }));
}

export async function fetchProjectDocuments(
  projectId: string,
): Promise<ProjectDocument[] | null> {
  const { data, error } = await client().rpc(
    "project_documents" as never,
    { p_project: projectId } as never,
  );
  if (error) throw error;
  return documentsFrom(data);
}

export const documentMaxBytes = 10 * 1024 * 1024;

/** Upload and add. The file goes under the company; a pdf only. */
export async function addProjectDocument(input: {
  orgId: string;
  projectId: string;
  title: string;
  file: File;
  sign: boolean;
}): Promise<
  FunctionResult<{ documentId: string; requested: number; mailed: number }>
> {
  const path = `${input.orgId}/project-${input.projectId}-${crypto.randomUUID()}.pdf`;
  const { error } = await client()
    .storage.from("documents")
    .upload(path, input.file, {
      contentType: "application/pdf",
      upsert: false,
    });
  if (error) return { ok: false, error: { code: "unavailable" } };
  const result = await callWithSession<{
    documentId: string;
    requested: number;
    mailed: number;
  }>("request-signature", {
    projectId: input.projectId,
    title: input.title.trim(),
    path,
    sign: input.sign,
  });
  if (!result.ok)
    await client()
      .storage.from("documents")
      .remove([path])
      .catch(() => undefined);
  return result;
}

export function remindSigner(
  requestId: string,
): Promise<FunctionResult<{ mailed: boolean }>> {
  return callWithSession("remind-signature", { requestId });
}

export function withdrawDocument(
  documentId: string,
): Promise<FunctionResult<unknown>> {
  return callWithSession("withdraw-agreement", { documentId });
}

/** Opens the file in a new tab with a link that holds a minute. */
export async function openDocument(path: string): Promise<void> {
  const opened = window.open("", "_blank");
  const { data, error } = await client()
    .storage.from("documents")
    .createSignedUrl(path, 60);
  if (error || !data) {
    opened?.close();
    throw error ?? new Error("no link");
  }
  if (opened) opened.location.href = data.signedUrl;
  else window.location.assign(data.signedUrl);
}
