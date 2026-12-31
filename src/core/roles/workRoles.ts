// Onze rollen and the examples (H8, ARCHITECTUUR 3.63): shared by the projects, where a role is chosen,
// and by Instellingen, where the list is kept. Read through work_roles_overview; changed through
// save_work_role, archive_work_role and adopt_example_role, for owner and planner (0039_roles.sql).
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** A requirement of a role: a kind of certificate, or Anders with a name of its own. */
export interface RoleCertificate {
  typeKey: string;
  customName: string | null;
}

export interface CertificateRow {
  type_key: string;
  custom_name: string | null;
}

export const certificatesFromRows = (rows: unknown): RoleCertificate[] =>
  ((rows as CertificateRow[] | null) ?? []).map((row) => ({ typeKey: row.type_key, customName: row.custom_name ?? null }));

export const certificatesToRows = (certificates: RoleCertificate[]): CertificateRow[] =>
  certificates.map((c) => ({ type_key: c.typeKey, custom_name: c.typeKey === "other" ? (c.customName ?? "").trim() : null }));

/** An answer to one of the eleven questions of a role. */
export interface RoleAnswerInput {
  questionId: string;
  value: string;
  note: string | null;
}

export const answersToRows = (answers: RoleAnswerInput[]) =>
  answers.map((a) => ({ question_id: a.questionId, value: a.value, note: a.note?.trim() || null }));

export interface WorkRole {
  id: string;
  name: string;
  exampleKey: string | null;
  certificates: RoleCertificate[];
  usedOn: number;
  hasAnswers: boolean;
  /** Its own answers in the current version; a project takes them over as a proposal (0130). */
  answers: RoleAnswerInput[];
}

export interface ExampleRole {
  key: string;
  name: string;
  certificates: string[];
}

export type WorkRoleOutcome = "ok" | "not_found" | "not_allowed" | "invalid" | "name_taken";

export async function fetchWorkRoles(orgId: string): Promise<WorkRole[]> {
  const { data, error } = await client().rpc("work_roles_overview", { p_org: orgId });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    exampleKey: row.example_key,
    certificates: certificatesFromRows(row.certificates),
    usedOn: row.used_on,
    hasAnswers: row.has_answers,
    answers: ((row.answers as Array<{ question_id: string; value: string; note: string | null }> | null) ?? []).map((a) => ({
      questionId: a.question_id,
      value: a.value,
      note: a.note,
    })),
  }));
}

export async function fetchExampleRoles(): Promise<ExampleRole[]> {
  const { data, error } = await client()
    .from("example_roles")
    .select("key, name, sort_order, example_role_certificates(type_key)")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Array<{ key: string; name: unknown; example_role_certificates?: Array<{ type_key: string }> | null }>).map(
    (row) => ({
      key: row.key,
      name: ((row.name as Record<string, string> | null)?.nl ?? row.key) as string,
      certificates: (row.example_role_certificates ?? []).map((c) => c.type_key),
    }),
  );
}

/** Save a role of Onze rollen with its answers. A new one gets its id back. */
export async function saveWorkRole(
  orgId: string,
  id: string | null,
  name: string,
  certificates: RoleCertificate[],
  answers: RoleAnswerInput[] = [],
): Promise<{ outcome: WorkRoleOutcome; id: string | null }> {
  const { data, error } = await client().rpc("save_work_role", {
    p_org: orgId,
    p_role: id as string,
    p_name: name,
    p_certificates: certificatesToRows(certificates) as never,
    p_answers: answersToRows(answers) as never,
  });
  if (error) throw error;
  const row = (data ?? [])[0];
  return { outcome: (row?.outcome ?? "invalid") as WorkRoleOutcome, id: row?.id ?? null };
}

export async function archiveWorkRole(id: string): Promise<WorkRoleOutcome> {
  const { data, error } = await client().rpc("archive_work_role", { p_role: id });
  if (error) throw error;
  return data as WorkRoleOutcome;
}

/** Take an example into Onze rollen. A name that is already there is refused by the database. */
export async function adoptExampleRole(orgId: string, key: string): Promise<"ok" | "name_taken"> {
  const { error } = await client().rpc("adopt_example_role", { target_org: orgId, example: key });
  if (!error) return "ok";
  if (/duplicate|unique/i.test(error.message)) return "name_taken";
  throw error;
}
