// The roles on a project (E4.6, E11, ARCHITECTUUR 3.63). Read through project_roles_overview,
// project_role_detail, project_role_questions, role_questions and work_role_projects; changed through
// create_project_role, save_project_role, remove_project_role and answer_role_question (0039, 0130).
import { getSupabase } from "~/core/data/supabase";
import {
  answersToRows,
  certificatesFromRows,
  certificatesToRows,
  type RoleAnswerInput,
  type RoleCertificate,
} from "~/core/roles/workRoles";

export type { RoleAnswerInput };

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
  workRoleId: string;
  /** On how many projects the role of the company stands. */
  usedOn: number;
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

/** What the role page saves in one go. The period of a role follows the project. */
export interface RoleValues {
  name: string;
  headcount: number;
  certificates: RoleCertificate[];
}

export type RoleSource = "new" | "own" | "example";
export type SaveRoleOutcome = "ok" | "not_found" | "not_allowed" | "invalid" | "locked";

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
    workRoleId: row.work_role_id,
    usedOn: row.used_on,
  };
}

type QuestionRow = {
  id: string;
  sort_order: number;
  viewpoint_name: string;
  question: string;
  help: string | null;
  options: unknown;
  review_at_completion: boolean;
  hints: string[] | null;
  version: string;
  source_note: string;
  source_url: string | null;
  last_checked_at: string;
};

/** The questions of a role on a project, in the version of that role. */
export async function fetchRoleQuestions(roleId: string): Promise<RoleQuestion[]> {
  const { data, error } = await client().rpc("project_role_questions", { p_role: roleId });
  if (error) throw error;
  return ((data ?? []) as QuestionRow[]).map(questionFromRow);
}

/** The questions of a role that is not on a project yet: the current version, with the hints of the sector. */
export async function fetchNewRoleQuestions(orgId: string): Promise<RoleQuestion[]> {
  const { data, error } = await client().rpc("role_questions", { p_org: orgId });
  if (error) throw error;
  return ((data ?? []) as QuestionRow[]).map(questionFromRow);
}

function questionFromRow(row: QuestionRow): RoleQuestion {
  return {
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
  };
}

/**
 * Put a new role on the project. With listed, an owner or planner also puts it in Onze rollen, with its
 * answers; a name that stands there already gives name_taken.
 */
export async function createRole(
  projectId: string,
  orgId: string,
  values: RoleValues,
  options: { listed?: boolean; answers?: RoleAnswerInput[] } = {},
): Promise<{ id: string } | "name_taken"> {
  const { data, error } = await client().rpc("create_project_role", {
    p_project: projectId,
    p_org: orgId,
    p_source: "new",
    p_name: values.name,
    p_headcount: values.headcount,
    p_certificates: certificatesToRows(values.certificates) as never,
    p_listed: options.listed ?? false,
    p_answers: answersToRows(options.answers ?? []) as never,
  });
  if (error) {
    if (error.code === "23505") return "name_taken";
    throw error;
  }
  return { id: data as string };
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

/** Save the name, the number, the certificates and the changed answers of a role on a project, all or nothing. */
export async function saveRole(roleId: string, values: RoleValues, answers: RoleAnswerInput[]): Promise<SaveRoleOutcome> {
  const { data, error } = await client().rpc("save_project_role", {
    p_role: roleId,
    p_name: values.name,
    p_headcount: values.headcount,
    p_certificates: certificatesToRows(values.certificates) as never,
    p_answers: answersToRows(answers) as never,
  });
  if (error) throw error;
  return data as SaveRoleOutcome;
}

/** A project that has not ended, with the places and shifts of the role there (Komende projecten). */
export interface RoleProject {
  projectId: string;
  name: string;
  startsOn: string;
  endsOn: string;
  locationName: string | null;
  city: string | null;
  clientConfirmedAt: string | null;
  planningConfirmedAt: string | null;
  places: number;
  shifts: number;
}

export async function fetchRoleProjects(workRoleId: string): Promise<RoleProject[]> {
  const { data, error } = await client().rpc("work_role_projects", { p_work_role: workRoleId });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    projectId: row.project_id,
    name: row.name,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    locationName: row.location_name,
    city: row.city,
    clientConfirmedAt: row.client_confirmed_at,
    planningConfirmedAt: row.planning_confirmed_at,
    places: row.places,
    shifts: row.shifts,
  }));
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
