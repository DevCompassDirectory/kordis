// The roles on a project (E4.6, E11, ARCHITECTUUR 3.63). Read through project_roles_overview,
// project_role_detail and project_role_questions; changed through create_project_role, save_project_role,
// remove_project_role, add_role_requirement, answer_role_question and keep_work_role (0039_roles.sql).
import { getSupabase } from "~/core/data/supabase";
import {
  certificatesFromRows,
  certificatesToRows,
  type RoleCertificate,
} from "~/core/roles/workRoles";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export interface ProjectRole {
  id: string;
  name: string;
  headcount: number;
  hired: number;
  startsOn: string;
  endsOn: string;
  countryCode: string;
  certificates: RoleCertificate[];
  answered: number;
  proposals: number;
  questions: number;
  hasInvites: boolean;
}

export interface RoleAnswer {
  questionId: string;
  value: string;
  note: string | null;
  isProposal: boolean;
}

export interface RoleDetail {
  id: string;
  projectId: string;
  hiringOrgId: string;
  name: string;
  headcount: number;
  startsOn: string;
  endsOn: string;
  countryCode: string;
  certificates: RoleCertificate[];
  answers: RoleAnswer[];
  hasInvites: boolean;
  invited: number;
  lockedDossiers: number;
  workRoleListed: boolean;
}

export interface RoleQuestion {
  id: string;
  sortOrder: number;
  viewpointName: string;
  question: string;
  help: string | null;
  options: Array<{ value: string; label: string }>;
  reviewAtCompletion: boolean;
  hints: string[];
  source: {
    note: string;
    version: string;
    lastCheckedAt: string;
    url: string | null;
  };
}

export interface RoleValues {
  name: string;
  headcount: number;
  startsOn: string;
  endsOn: string;
  countryCode: string;
  certificates: RoleCertificate[];
}

export type RoleSource = "new" | "own" | "example";
export type SaveRoleOutcome =
  "ok" | "not_found" | "not_allowed" | "invalid" | "outside_project" | "locked";

/** The eleven questions are done when each has an answer that is not a proposal. */
export const questionsOpen = (
  role: Pick<ProjectRole, "questions" | "answered">,
) => Math.max(0, role.questions - role.answered);

export async function fetchProjectRoles(
  projectId: string,
  orgId: string,
): Promise<ProjectRole[]> {
  const { data, error } = await client().rpc("project_roles_overview", {
    p_project: projectId,
    p_org: orgId,
  });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    headcount: row.headcount,
    hired: row.hired,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    countryCode: row.country_code,
    certificates: certificatesFromRows(row.certificates),
    answered: row.answered,
    proposals: row.proposals,
    questions: row.questions,
    hasInvites: row.has_invites,
  }));
}

export async function fetchRole(roleId: string): Promise<RoleDetail | null> {
  const { data, error } = await client().rpc("project_role_detail", {
    p_role: roleId,
  });
  if (error) throw error;
  const row = (data ?? [])[0];
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    hiringOrgId: row.hiring_org_id,
    name: row.name,
    headcount: row.headcount,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    countryCode: row.country_code,
    certificates: certificatesFromRows(row.certificates),
    answers: (
      (row.answers as Array<{
        question_id: string;
        value: string;
        note: string | null;
        is_proposal: boolean;
      }> | null) ?? []
    ).map((a) => ({
      questionId: a.question_id,
      value: a.value,
      note: a.note,
      isProposal: a.is_proposal,
    })),
    hasInvites: row.has_invites,
    invited: row.invited,
    lockedDossiers: row.locked_dossiers,
    workRoleListed: row.work_role_listed,
  };
}

export async function fetchRoleQuestions(
  roleId: string,
): Promise<RoleQuestion[]> {
  const { data, error } = await client().rpc("project_role_questions", {
    p_role: roleId,
  });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    sortOrder: row.sort_order,
    viewpointName: row.viewpoint_name,
    question: row.question,
    help: row.help,
    options:
      (row.options as Array<{ value: string; label: string }> | null) ?? [],
    reviewAtCompletion: row.review_at_completion,
    hints: row.hints ?? [],
    source: {
      note: row.source_note,
      version: row.version,
      lastCheckedAt: row.last_checked_at,
      url: row.source_url,
    },
  }));
}

/** Put a role on the project. A new role brings its values; one used before and an example bring their own. */
export async function createRole(
  projectId: string,
  orgId: string,
  source: RoleSource,
  ref: string | null,
  values?: RoleValues,
): Promise<string> {
  const { data, error } = await client().rpc("create_project_role", {
    p_project: projectId,
    p_org: orgId,
    p_source: source,
    p_ref: ref as string,
    p_name: values?.name as string,
    p_headcount: values?.headcount ?? 1,
    p_starts: values?.startsOn as string,
    p_ends: values?.endsOn as string,
    p_country: values?.countryCode as string,
    p_certificates: (values
      ? certificatesToRows(values.certificates)
      : null) as never,
  });
  if (error) throw error;
  return data as string;
}

/** A role this company used before, or keeps in Onze rollen, that is not on this project yet. */
export interface RoleChoice {
  id: string;
  name: string;
  certificates: RoleCertificate[];
  answered: number;
  lastProject: string | null;
}

export async function fetchRoleChoices(projectId: string, orgId: string): Promise<RoleChoice[]> {
  const { data, error } = await client().rpc("project_role_choices", { p_project: projectId, p_org: orgId });
  if (error) throw error;
  return ((data ?? []) as { id: string; name: string; certificates: unknown; answered: number | null; last_project: string | null }[]).map((row) => ({
    id: row.id,
    name: row.name,
    certificates: certificatesFromRows(row.certificates),
    answered: row.answered ?? 0,
    lastProject: row.last_project,
  }));
}

/** Several roles at once, all or none. A role that stands on the project already is skipped. */
export async function addRoles(projectId: string, orgId: string, own: string[], examples: string[]): Promise<void> {
  const { error } = await client().rpc("add_project_roles", { p_project: projectId, p_org: orgId, p_own: own, p_examples: examples });
  if (error) throw error;
}

/** What a role from Onze rollen or an example needs on this project: the rest comes from the role itself. */
export interface TakeValues {
  headcount: number;
  startsOn: string;
  endsOn: string;
  countryCode: string;
}

/** Put a role from Onze rollen or an example on the project, with only what differs per project. */
export async function takeRole(
  projectId: string,
  orgId: string,
  source: "own" | "example",
  ref: string,
  values: TakeValues,
): Promise<string> {
  const { data, error } = await client().rpc("create_project_role", {
    p_project: projectId,
    p_org: orgId,
    p_source: source,
    p_ref: ref,
    p_headcount: values.headcount,
    p_starts: values.startsOn,
    p_ends: values.endsOn,
    p_country: values.countryCode,
  });
  if (error) throw error;
  return data as string;
}

export async function saveRole(
  roleId: string,
  values: RoleValues,
  withCertificates: boolean,
): Promise<SaveRoleOutcome> {
  const { data, error } = await client().rpc("save_project_role", {
    p_role: roleId,
    p_name: values.name,
    p_headcount: values.headcount,
    p_starts: values.startsOn,
    p_ends: values.endsOn,
    p_country: values.countryCode,
    p_certificates: (withCertificates
      ? certificatesToRows(values.certificates)
      : null) as never,
  });
  if (error) throw error;
  return data as SaveRoleOutcome;
}

export async function removeRole(
  roleId: string,
): Promise<"ok" | "not_found" | "not_allowed" | "invited"> {
  const { data, error } = await client().rpc("remove_project_role", {
    p_role: roleId,
  });
  if (error) throw error;
  return data as "ok" | "not_found" | "not_allowed" | "invited";
}

export async function addRequirement(
  roleId: string,
  certificate: RoleCertificate,
): Promise<{ outcome: string; notified: number }> {
  const { data, error } = await client().rpc("add_role_requirement", {
    p_role: roleId,
    p_type: certificate.typeKey,
    p_custom_name: certificate.customName as string,
  });
  if (error) throw error;
  const row = (data ?? [])[0];
  return { outcome: row?.outcome ?? "invalid", notified: row?.notified ?? 0 };
}

export async function answerQuestion(
  roleId: string,
  questionId: string,
  value: string,
  note: string,
): Promise<string> {
  const { data, error } = await client().rpc("answer_role_question", {
    p_role: roleId,
    p_question: questionId,
    p_value: value,
    p_note: note,
  });
  if (error) throw error;
  return data as string;
}

export async function keepRole(
  roleId: string,
): Promise<"ok" | "not_found" | "not_allowed" | "name_taken"> {
  const { data, error } = await client().rpc("keep_work_role", {
    p_role: roleId,
  });
  if (error) throw error;
  return data as "ok" | "not_found" | "not_allowed" | "name_taken";
}
