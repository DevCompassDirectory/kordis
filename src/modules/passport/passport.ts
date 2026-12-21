// The data of the work passport (F1, ARCHITECTUUR 3.57). Reading goes through the row security; writing
// through four functions in the database (0031_passport.sql). A file goes up first, into the own
// folder, and then the function points at it; when the function fails, the file comes down again.
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type CertificateGroup = "safety" | "height" | "equipment" | "transport" | "power" | "show" | "public" | "hospitality" | "other";
export const certificateGroups: CertificateGroup[] = ["safety", "height", "equipment", "transport", "power", "show", "public", "hospitality", "other"];

export interface CertificateType {
  key: string;
  name: string;
  group: CertificateGroup;
  typicalValidityMonths: number | null;
}

export interface Certificate {
  id: string;
  typeKey: string;
  customName: string | null;
  issuer: string | null;
  number: string | null;
  issuedOn: string | null;
  validUntil: string | null;
  filePath: string | null;
  archivedAt: string | null;
}

export interface Insurance {
  id: string;
  kind: string;
  insurer: string | null;
  policyNumber: string | null;
  amountCents: number | null;
  validUntil: string | null;
  filePath: string | null;
}

export type Bucket = "certificates" | "insurances";

export async function fetchCertificateTypes(): Promise<CertificateType[]> {
  const { data, error } = await client()
    .from("certificate_types")
    .select("key, name, group_key, typical_validity_months, sort_order")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []).map((row) => ({
    key: row.key,
    name: ((row.name as Record<string, string> | null)?.nl ?? row.key) as string,
    group: row.group_key as CertificateGroup,
    typicalValidityMonths: row.typical_validity_months,
  }));
}

export async function fetchCertificates(profileId: string): Promise<Certificate[]> {
  const { data, error } = await client()
    .from("profile_certificates")
    .select("id, type_key, custom_name, issuer_name, certificate_number, issued_on, valid_until, file_path, archived_at")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    typeKey: row.type_key,
    customName: row.custom_name,
    issuer: row.issuer_name,
    number: row.certificate_number,
    issuedOn: row.issued_on,
    validUntil: row.valid_until,
    filePath: row.file_path,
    archivedAt: row.archived_at,
  }));
}

export async function fetchInsurances(orgId: string): Promise<Insurance[]> {
  const { data, error } = await client()
    .from("org_insurances")
    .select("id, kind, insurer, policy_number, insured_amount_cents, valid_until, file_path, archived_at")
    .eq("org_id", orgId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? [])
    .filter((row) => !row.archived_at)
    .map((row) => ({
      id: row.id,
      kind: row.kind,
      insurer: row.insurer,
      policyNumber: row.policy_number,
      amountCents: row.insured_amount_cents,
      validUntil: row.valid_until,
      filePath: row.file_path,
    }));
}

/** The latest intake: valid_until decides its status (intakeStatus). */
export async function fetchLatestIntake(profileId: string): Promise<{ validUntil: string; filledAt: string } | null> {
  const { data, error } = await client()
    .from("profile_intakes")
    .select("valid_until, filled_at")
    .eq("profile_id", profileId)
    .order("filled_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? { validUntil: data.valid_until, filledAt: data.filled_at } : null;
}

/** Why an upload failed: the connection, or something else. The message says which (F1 5). */
export class UploadError extends Error {
  constructor(public readonly reason: "connection" | "other") {
    super(`upload failed: ${reason}`);
  }
}

const offline = (error: unknown) => (typeof navigator !== "undefined" && !navigator.onLine) || error instanceof TypeError;

/** Uploads into {folder}/{new id}: the own folder of the person or the company. The name of the file is not kept. */
export async function uploadFile(bucket: Bucket, folder: string, file: File): Promise<string> {
  const path = `${folder}/${crypto.randomUUID()}`;
  try {
    const { error } = await client().storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new UploadError(offline(error) ? "connection" : "other");
  } catch (error) {
    throw error instanceof UploadError ? error : new UploadError(offline(error) ? "connection" : "other");
  }
  return path;
}

async function removeFile(bucket: Bucket, path: string | null) {
  if (path) await client().storage.from(bucket).remove([path]).catch(() => undefined);
}

/** The generated types call every argument required; the database takes null for an empty field. */
const orNull = <T>(value: T | null): T => value as T;

export interface CertificateInput {
  typeKey: string;
  customName: string | null;
  issuer: string | null;
  number: string | null;
  issuedOn: string | null;
  validUntil: string | null;
  filePath: string;
  /** Renewing: the certificate that goes to the archive. */
  replaces?: string;
}

export async function addCertificate(input: CertificateInput): Promise<void> {
  const { error } = await client().rpc("add_certificate", {
    p_type: input.typeKey,
    p_custom_name: orNull(input.customName),
    p_issuer: orNull(input.issuer),
    p_number: orNull(input.number),
    p_issued_on: orNull(input.issuedOn),
    p_valid_until: orNull(input.validUntil),
    p_file_path: input.filePath,
    p_replaces: input.replaces,
  });
  if (error) {
    await removeFile("certificates", input.filePath);
    throw error;
  }
}

export async function deleteCertificate(id: string): Promise<void> {
  const { data, error } = await client().rpc("delete_certificate", { p_id: id });
  if (error) throw error;
  const row = (data as Array<{ outcome: string; file_path: string | null }> | null)?.[0];
  if (row?.outcome === "deleted") await removeFile("certificates", row.file_path);
}

export interface InsuranceInput {
  orgId: string;
  kind: string;
  insurer: string | null;
  policyNumber: string | null;
  amountCents: number | null;
  validUntil: string | null;
  filePath: string;
}

export async function addInsurance(input: InsuranceInput): Promise<void> {
  const { error } = await client().rpc("add_insurance", {
    p_org: input.orgId,
    p_kind: input.kind,
    p_insurer: orNull(input.insurer),
    p_policy: orNull(input.policyNumber),
    p_amount_cents: orNull(input.amountCents),
    p_valid_until: orNull(input.validUntil),
    p_file_path: input.filePath,
  });
  if (error) {
    await removeFile("insurances", input.filePath);
    throw error;
  }
}

export async function deleteInsurance(id: string): Promise<void> {
  const { data, error } = await client().rpc("delete_insurance", { p_id: id });
  if (error) throw error;
  const row = (data as Array<{ outcome: string; file_path: string | null }> | null)?.[0];
  if (row?.outcome === "deleted") await removeFile("insurances", row.file_path);
}

/** Opens a file in a new tab, through a link that is valid for a minute. */
export async function openFile(bucket: Bucket, path: string): Promise<void> {
  const opened = window.open("", "_blank");
  const { data, error } = await client().storage.from(bucket).createSignedUrl(path, 60);
  if (error || !data) {
    opened?.close();
    throw error ?? new Error("no link");
  }
  if (opened) opened.location.href = data.signedUrl;
  else window.location.assign(data.signedUrl);
}
