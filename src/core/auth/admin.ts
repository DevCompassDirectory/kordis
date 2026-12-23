// Our own admin (ARCHITECTUUR 3.46 and 3.47): the flag for Kordis itself, the code from an app as the
// second step of signing in, and the calls of T1. The database decides; every function of the admin
// asks is_kordis_admin(), which needs the flag and a session that passed the code (aal2).
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase, type KordisClient } from "~/core/data/supabase";
import { callWithSession } from "./session";

function client(): KordisClient {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

/** none: not an admin (I1). enroll: link an app first. verify: ask the code. ok: in. */
export type AdminStep = "none" | "enroll" | "verify" | "ok";

export async function fetchAdminStep(): Promise<AdminStep> {
  const supabase = getSupabase();
  if (!supabase) return "none";
  const { data, error } = await supabase.rpc("admin_step");
  if (error) throw error;
  return data === "enroll" || data === "verify" || data === "ok" ? data : "none";
}

export interface Enrollment {
  factorId: string;
  /** An image of the QR code, as Supabase gives it. */
  qrCode: string;
  secret: string;
}

/** Starts linking an app. A link that was begun and not finished is removed first. */
export async function startEnrollment(): Promise<Enrollment> {
  const mfa = client().auth.mfa;
  const listed = await mfa.listFactors();
  for (const factor of listed.data?.all ?? []) {
    if (factor.status !== "verified") await mfa.unenroll({ factorId: factor.id });
  }
  const { data, error } = await mfa.enroll({ factorType: "totp" });
  if (error || !data) throw error ?? new Error("enroll failed");
  return { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
}

/** The factor to ask the code for, once an app is linked. */
export async function verifiedFactor(): Promise<string | null> {
  const { data } = await client().auth.mfa.listFactors();
  return data?.totp[0]?.id ?? null;
}

/** Checks a code. Right: the session becomes aal2. */
export async function verifyCode(factorId: string, code: string): Promise<"ok" | "wrong" | "failed"> {
  const { error } = await client().auth.mfa.challengeAndVerify({ factorId, code: code.replace(/\s/g, "") });
  if (!error) return "ok";
  return error.status === 422 || error.status === 400 || /code|invalid/i.test(error.message) ? "wrong" : "failed";
}

export interface InboxItem {
  kind: "application" | "message";
  id: string;
  name: string;
  email: string;
  companyName: string | null;
  partyKind: "company" | "sole_trader" | "both" | null;
  hiresPerYear: string | null;
  message: string | null;
  state: "new" | "contacted" | "invited" | "declined" | "answered";
  handledNote: string | null;
  createdAt: string;
}

export async function fetchInbox(open: boolean): Promise<InboxItem[]> {
  const { data, error } = await client().rpc("admin_inbox", { p_open: open });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    kind: row.kind === "message" ? "message" : "application",
    id: row.id,
    name: row.name,
    email: row.email,
    companyName: row.company_name,
    partyKind: (row.party_kind as InboxItem["partyKind"]) ?? null,
    hiresPerYear: row.hires_per_year,
    message: row.message,
    state: row.state as InboxItem["state"],
    handledNote: row.handled_note,
    createdAt: row.created_at,
  }));
}

export async function setApplication(id: string, state: "contacted" | "declined", note: string): Promise<boolean> {
  const { data, error } = await client().rpc("admin_set_application", { p_id: id, p_state: state, p_note: note });
  return !error && data === "ok";
}

export async function setMessage(id: string, state: "answered" | "new"): Promise<boolean> {
  const { data, error } = await client().rpc("admin_set_message", { p_id: id, p_state: state });
  return !error && data === "ok";
}

export async function invitePilot(email: string): Promise<FunctionResult<{ link: string; expiresAt: string; mailSent: boolean }>> {
  return callWithSession("invite-pilot", { email });
}

export interface CustomerRow {
  orgId: string;
  name: string;
  kind: "company" | "sole_trader";
  countryCode: string;
  registrationNumber: string | null;
  members: number;
}

export async function searchCustomers(query: string): Promise<CustomerRow[]> {
  const { data, error } = await client().rpc("admin_customers", { p_query: query });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    orgId: row.org_id,
    name: row.name,
    kind: row.kind === "sole_trader" ? "sole_trader" : "company",
    countryCode: row.country_code,
    registrationNumber: row.registration_number,
    members: row.members,
  }));
}

export interface Customer {
  name: string;
  kind: "company" | "sole_trader";
  countryCode: string;
  registrationNumber: string | null;
  createdAt: string;
  canHostProjects: boolean;
  entitlements: Array<{ moduleKey: string; source: "pilot" | "subscription" | "free"; validUntil: string | null; isActive: boolean }>;
  members: Array<{ firstName: string; lastName: string; email: string; role: "owner" | "planner" | "project_lead" | "employee"; joinedAt: string }>;
}

interface CustomerJson {
  name: string;
  kind: string;
  country_code: string;
  registration_number: string | null;
  created_at: string;
  can_host_projects: boolean;
  entitlements: Array<{ module_key: string; source: Customer["entitlements"][number]["source"]; valid_until: string | null; is_active: boolean }>;
  members: Array<{ first_name: string; last_name: string; email: string; role: Customer["members"][number]["role"]; joined_at: string }>;
}

/** One customer. Opening it is written in the log. */
export async function fetchCustomer(orgId: string): Promise<Customer | null> {
  const { data, error } = await client().rpc("admin_customer", { p_org: orgId });
  if (error) throw error;
  if (!data) return null;
  const json = data as unknown as CustomerJson;
  return {
    name: json.name,
    kind: json.kind === "sole_trader" ? "sole_trader" : "company",
    countryCode: json.country_code,
    registrationNumber: json.registration_number,
    createdAt: json.created_at,
    canHostProjects: json.can_host_projects,
    entitlements: json.entitlements.map((e) => ({ moduleKey: e.module_key, source: e.source, validUntil: e.valid_until, isActive: e.is_active })),
    members: json.members.map((m) => ({ firstName: m.first_name, lastName: m.last_name, email: m.email, role: m.role, joinedAt: m.joined_at })),
  };
}

/** The blocks of T4 (ARCHITECTUUR 3.48). Each loads on its own; only counts, never a person. */
export type VisitPeriod = 7 | 30 | 90;
export interface VisitBlocks {
  totals: { views: number; views_before: number; visits: number; visits_before: number; pilot: number; pilot_before: number; newsletter: number; newsletter_before: number };
  days: Array<{ day: string; views: number }>;
  pages: Array<{ path: string; views: number; share: number }>;
  referrers: Array<{ host: string | null; visits: number }>;
  devices: { mobile: number; desktop: number };
  cta: Array<{ path: string; place: string; clicks: number }>;
}

export async function fetchVisits<B extends keyof VisitBlocks>(block: B, days: VisitPeriod): Promise<VisitBlocks[B]> {
  const { data, error } = await client().rpc("admin_visits", { p_block: block, p_days: days });
  if (error) throw error;
  if (data === null) throw new Error("no answer");
  return data as unknown as VisitBlocks[B];
}

/** Fouten in de app (T6, ARCHITECTUUR 3.52): the columns of client_errors, never a person. */
export interface ClientError {
  occurred_at: string;
  reference: string;
  message: string;
  stack: string | null;
  route: string | null;
  release: string | null;
  browser: string | null;
  device: "mobile" | "desktop" | null;
}
export interface FrequentError {
  message: string;
  route: string | null;
  count: number;
  last: string;
}

async function errorsRpc(args: { p_block: string; p_before?: string; p_reference?: string; p_days?: number }) {
  const { data, error } = await client().rpc("admin_errors", args);
  if (error) throw error;
  if (data === null) throw new Error("no answer");
  return data as unknown;
}

export async function fetchLatestErrors(before?: string): Promise<{ rows: ClientError[]; more: boolean }> {
  return (await errorsRpc({ p_block: "latest", ...(before ? { p_before: before } : {}) })) as { rows: ClientError[]; more: boolean };
}

export async function findError(reference: string): Promise<ClientError[]> {
  return (await errorsRpc({ p_block: "find", p_reference: reference })) as ClientError[];
}

export async function fetchFrequentErrors(days: VisitPeriod): Promise<FrequentError[]> {
  return (await errorsRpc({ p_block: "frequent", p_days: days })) as FrequentError[];
}

/** Nieuwsbrief (T7, ARCHITECTUUR 3.53): read only, nobody is subscribed from the admin. */
export type NewsletterState = "subscribed" | "pending" | "unsubscribed";
export interface Subscription {
  email: string;
  source: "blog" | "post" | "account";
  requested_at: string;
  confirmed_at: string | null;
  unsubscribed_at: string | null;
  at: string;
}

export async function fetchSubscriptions(state: NewsletterState, before?: string, search?: string): Promise<{ rows: Subscription[]; more: boolean }> {
  const { data, error } = await client().rpc("admin_newsletter", {
    p_state: state,
    ...(before ? { p_before: before } : {}),
    ...(search ? { p_search: search } : {}),
  });
  if (error) throw error;
  if (data === null) throw new Error("no answer");
  return data as unknown as { rows: Subscription[]; more: boolean };
}

export async function fetchSubscriptionCounts(): Promise<Record<NewsletterState, number>> {
  const { data, error } = await client().rpc("admin_newsletter_counts");
  if (error) throw error;
  if (data === null) throw new Error("no answer");
  return data as unknown as Record<NewsletterState, number>;
}

/** Beheerders (T8, ARCHITECTUUR 3.54). */
export interface KordisAdmin {
  profile_id: string;
  name: string;
  email: string;
  added_at: string;
  has_code: boolean;
  is_self: boolean;
}
export type AdminChange = "ok" | "no_account" | "already" | "last" | "self" | "not_found";

export async function fetchAdmins(): Promise<KordisAdmin[]> {
  const { data, error } = await client().rpc("admin_admins");
  if (error) throw error;
  return (data ?? []) as KordisAdmin[];
}

export async function addAdmin(email: string): Promise<AdminChange> {
  const { data, error } = await client().rpc("admin_add_admin", { p_email: email });
  if (error) throw error;
  return data as AdminChange;
}

export async function removeAdmin(profileId: string): Promise<AdminChange> {
  const { data, error } = await client().rpc("admin_remove_admin", { p_profile: profileId });
  if (error) throw error;
  return data as AdminChange;
}

/** Instellingen (T9, ARCHITECTUUR 3.55): a value changes only within its bounds, and is logged. */
export interface AppSetting {
  key: string;
  value: number;
  min_value: number | null;
  max_value: number | null;
  editable: boolean;
  updated_at: string;
}
export type SettingChange = "ok" | "out_of_range" | "locked" | "not_found";

export async function fetchSettings(): Promise<AppSetting[]> {
  const { data, error } = await client().rpc("admin_settings");
  if (error) throw error;
  return (data ?? []) as AppSetting[];
}

export async function saveSetting(key: string, value: number): Promise<SettingChange> {
  const { data, error } = await client().rpc("admin_set_setting", { p_key: key, p_value: value });
  if (error) throw error;
  return data as SettingChange;
}

/** The articles of Backstage and Uitleg, through save-post (T5, ARCHITECTUUR 3.49). */
export type PostFolder = "blog" | "uitleg";
export interface PostSummary {
  folder: PostFolder;
  slug: string;
  sha: string;
  title: string;
  category: string | null;
  date: string | null;
  lastCheckedAt: string | null;
  draft: boolean;
  invalid: boolean;
}
export type PostIssueCode = "missing" | "invalid" | "rules_source" | "rules_learn" | "learn_unknown" | "no_head";
export type SaveAnswer =
  | { saved: true; sha: string; wording: { words: string[]; dash: boolean } }
  | { saved: false; issues: Array<{ field: string; code: PostIssueCode }> };

export async function listPosts(): Promise<PostSummary[]> {
  const result = await callWithSession<{ posts: PostSummary[] }>("save-post", { action: "list" });
  if (!result.ok) throw new Error(result.error.code);
  return result.data.posts;
}

export async function getPost(folder: PostFolder, slug: string): Promise<{ source: string; sha: string }> {
  const result = await callWithSession<{ source: string; sha: string }>("save-post", { action: "get", folder, slug });
  if (!result.ok) throw new Error(result.error.code);
  return result.data;
}

export async function savePost(folder: PostFolder, slug: string, source: string, sha: string | null): Promise<FunctionResult<SaveAnswer>> {
  return callWithSession<SaveAnswer>("save-post", { action: "save", folder, slug, source, sha });
}

/** The kinds of certificate and the own names typed with Anders (T3, ARCHITECTUUR 3.58). */
export interface AdminCertificateType {
  key: string;
  name: string;
  group_key: string;
  typical_validity_months: number | null;
  sort_order: number;
  in_use: number;
}
export interface CustomCertificateName {
  name: string;
  chosen: number;
  people: number;
}

export async function fetchCertificateTypesAdmin(): Promise<AdminCertificateType[]> {
  const { data, error } = await client().rpc("admin_certificate_types");
  if (error) throw error;
  return (data ?? []) as AdminCertificateType[];
}

export async function fetchCustomCertificateNames(): Promise<CustomCertificateName[]> {
  const { data, error } = await client().rpc("admin_custom_certificate_names");
  if (error) throw error;
  return (data ?? []) as CustomCertificateName[];
}

export async function linkCustomName(name: string, type: string): Promise<"ok" | "not_found"> {
  const { data, error } = await client().rpc("admin_link_custom_name", { p_name: name, p_type: type });
  if (error) throw error;
  return data as "ok" | "not_found";
}

/** The key of the new kind, or why not. */
export async function addCertificateType(input: { name: string; group: string; months: number | null; linkName: string | null }): Promise<string> {
  const { data, error } = await client().rpc("admin_add_certificate_type", {
    p_name: input.name,
    p_group: input.group,
    p_months: input.months as number,
    p_link_name: input.linkName as string,
  });
  if (error) throw error;
  return data as string;
}

/** Meldingen over regels en bronnen (T2, ARCHITECTUUR 3.75): what users reported, with the rule and the version. */
export interface ContentReport {
  id: string;
  kind: "country_rule" | "source";
  country_code: string | null;
  subject: string;
  version: string | null;
  source_url: string | null;
  page: string | null;
  message: string;
  email: string;
  state: "new" | "answered";
  answer: string | null;
  answered_at: string | null;
  created_at: string;
}

export async function fetchReports(open: boolean): Promise<ContentReport[]> {
  const { data, error } = await client().rpc("admin_reports" as never, { p_open: open } as never);
  if (error) throw error;
  if (data === null) throw new Error("no answer");
  return data as ContentReport[];
}

/** When we last checked a part (DOSSIER 11.1). Null where it is not in Kordis yet. */
export interface CheckDate {
  version: string;
  checked: string;
}
export interface CheckDates {
  checklist: CheckDate | null;
  intake: CheckDate | null;
  threshold: CheckDate | null;
  countries: Array<CheckDate & { country: string }>;
}

export async function fetchCheckDates(): Promise<CheckDates> {
  const { data, error } = await client().rpc("admin_check_dates" as never);
  if (error) throw error;
  if (data === null) throw new Error("no answer");
  return data as CheckDates;
}

/** Antwoorden: kept with the report and mailed to who reported it, through answer-report. */
export function answerReport(reportId: string, answer: string): Promise<FunctionResult<{ mailed: boolean }>> {
  return callWithSession<{ mailed: boolean }>("answer-report", { reportId, answer });
}
