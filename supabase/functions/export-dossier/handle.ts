// export-dossier: De bundel als pdf (step 2.16, E8 7, E4 3, DATABASE 7.1, ARCHITECTUUR 3.78). With a session
// only; owner or planner of the company that hires. One dossier that was locked, or all locked dossiers of a
// project in one file. The bundle goes to the bucket exports and the answer is a link of five minutes; the
// export before it, of the same job or project, goes. Reading never asks for an entitlement: this works after
// the subscription has ended too (BOUWPLAN 2.16).
//
// Step 2.17 (E7): a selection from the overview, 1 to 200 dossiers, of which only the locked ones go in. Up to
// 20 the file comes while you wait; more and the answer is busy at once, the file is made in the background,
// and when it is there a notification and the mail export.ready say so. The page then fetches it with
// {latest: true}: the newest export of this person in this company, for a day.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { exportReadyMail } from "../_shared/mail/exportMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { attachmentsOf, type Attachment, type Bundle, type Part, renderBundle } from "../_shared/pdf/bundle.ts";
import { dayOf, text } from "../_shared/pdf/confirmation.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_EXPORTS_PER_HOUR = 30;
/** The limit of the bucket exports (0006): a bigger file is not stored. */
export const MAX_BYTES = 10 * 1024 * 1024;
/** The most dossiers in one selection (E7, dossiers.export.tooMany). */
export const MAX_SELECTION = 200;
/** Up to this many locked dossiers the file comes while you wait; more go to the background. */
export const MAX_DIRECT = 20;
/** How long the last export of a selection can still be fetched with {latest: true}. */
export const LATEST_HOURS = 24;

export interface ProjectDossiers {
  code: string;
  orgId?: string;
  projectId?: string;
  projectName?: string;
  dossierIds?: string[];
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  bundle: (actor: string, dossierId: string) => Promise<Bundle | { code: string }>;
  projectDossiers: (actor: string, projectId: string) => Promise<ProjectDossiers>;
  /** A signed document from the bucket documents. */
  download: (path: string) => Promise<Uint8Array>;
  /** The bucket exports. */
  upload: (path: string, bytes: Uint8Array) => Promise<void>;
  list: (folder: string) => Promise<string[]>;
  remove: (paths: string[]) => Promise<void>;
  signUrl: (path: string, downloadName: string) => Promise<string>;
  origins: string[];
  now: () => Date;
  /** A unique part of the name, so two exports at the same moment never share a file. */
  id: () => string;
  /** export_allowed_as: owner or planner of the company, who may fetch the last export there. */
  allowed: (actor: string, orgId: string) => Promise<boolean>;
  /** export_ready_as: the notification for who asked, and where the mail goes. */
  ready: (actor: string, orgId: string) => Promise<Ready | null>;
  send: SendMail;
  /** Keeps the function alive for the work after the answer: EdgeRuntime.waitUntil in Deno. */
  waitUntil: (promise: Promise<unknown>) => void;
  /** Where a failure in the background goes; nobody is waiting for an answer there. */
  log: (message: string) => void;
}

export interface Ready {
  email: string | null;
  name: string | null;
}

/** How long the link to an export holds (storage.ts): an older export can go, a newer one is still in use. */
export const LINK_SECONDS = 300;

const uuid = z.string().uuid();
const schema = z.union([
  z.object({ dossierId: uuid }).strict(),
  z.object({ projectId: uuid }).strict(),
  z.object({ dossierIds: z.array(uuid).min(1).max(MAX_SELECTION) }).strict(),
  z.object({ latest: z.literal(true), orgId: uuid }).strict(),
]);

/** The exports of a selection, per company and per person: {latest: true} only looks in your own. */
export const selectionFolder = (orgId: string, actorId: string) => `${orgId}/selection/${actorId}`;

/** A name for the file without characters a file system does not like. */
export function fileName(...parts: string[]): string {
  const slug = parts
    .join(" ")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return `${slug || "dossier"}.pdf`;
}

const stamp = (at: Date) => at.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
const STAMP = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/;
const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);
/** The moment in the name of an export, or null for a file without one. */
const stampOf = (path: string): Date | null => {
  const m = STAMP.exec(nameOf(path));
  return m ? new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`) : null;
};

/** The name of a selection: as one dossier when it is one, otherwise the day it was made. */
function selectionName(bundles: Bundle[], at: Date): { title: string; name: string } {
  if (bundles.length === 1) {
    const content = (bundles[0]!.snapshot.content ?? {}) as Record<string, unknown>;
    return {
      title: text("dossier.bundle.title", { name: String(content.personName ?? "") }),
      name: fileName("dossier", String(content.personName ?? ""), String(content.projectName ?? "")),
    };
  }
  // There is no title of its own for a selection: the count says what is in it, without the full stop.
  return {
    title: text("dossier.bundle.project.count_other", { count: bundles.length }).replace(/\.$/, ""),
    name: fileName("dossiers", dayOf(at.toISOString())),
  };
}

/** The bundles of a selection that may go in: found, yours to read, and locked now. Ten at a time. */
async function lockedBundles(actor: string, ids: string[], bundle: Deps["bundle"]): Promise<Bundle[]> {
  const found: Array<Bundle | { code: string }> = [];
  for (let i = 0; i < ids.length; i += 10) found.push(...(await Promise.all(ids.slice(i, i + 10).map((id) => bundle(actor, id)))));
  return found.filter((b): b is Bundle => b.code === "ok" && (b as Bundle).state === "locked");
}

/**
 * Stores an export and lets an older one in the same folder go, so a bucket of old copies does not grow
 * (ARCHITECTUUR 3.78). Only one whose link has run out: a colleague may have one open that is a minute old.
 */
async function store(deps: Deps, folder: string, bytes: Uint8Array, at: Date): Promise<string> {
  const path = `${folder}/${stamp(at)}-${deps.id()}.pdf`;
  await deps.upload(path, bytes);
  const before = await deps.list(folder).catch(() => [] as string[]);
  const cutoff = stamp(new Date(at.getTime() - LINK_SECONDS * 1000));
  const old = before.filter((p) => STAMP.test(nameOf(p)) && nameOf(p).slice(0, 16) < cutoff);
  await deps.remove(old).catch(() => undefined);
  return path;
}

/**
 * A big selection, after the answer. When it is stored, the notification and the mail. Whatever fails
 * here is logged and nothing is sent: a mail about an export that is not there would send you for nothing.
 */
async function inBackground(deps: Deps, actor: string, bundles: Bundle[], made: Date, site: string): Promise<void> {
  const orgId = bundles[0]!.orgId;
  try {
    const parts: Part[] = [];
    for (const b of bundles) parts.push(await withAttachments(b, deps.download));
    const { title } = selectionName(bundles, made);
    const bytes = await renderBundle(parts, { at: made, by: bundles[0]!.actorName }, title);
    if (bytes.length > MAX_BYTES) {
      deps.log(`export-dossier: a selection of ${bundles.length} is too large to store`);
      return;
    }
    // The moment it is stored, not the moment it was asked: {latest: true} takes the newest.
    await store(deps, selectionFolder(orgId, actor), bytes, deps.now());
    const to = await deps.ready(actor, orgId);
    if (!to?.email) {
      deps.log("export-dossier: no address for the mail export.ready");
      return;
    }
    await deps.send(exportReadyMail(site, to.email, to.name ?? undefined));
  } catch (error) {
    deps.log(`export-dossier: the export in the background failed: ${error instanceof Error ? error.message : "unknown"}`);
  }
}

/** {latest: true}: a link to the newest export of a selection of yours in this company, of the last day. */
async function latest(deps: Deps, actor: string, orgId: string, headers: Record<string, string>): Promise<Response> {
  try {
    if (!(await deps.allowed(actor, orgId))) return fail({ code: "not_found" }, headers);
    const files = await deps.list(selectionFolder(orgId, actor));
    const cutoff = stamp(new Date(deps.now().getTime() - LATEST_HOURS * 3600 * 1000));
    const newest = files
      .filter((p) => STAMP.test(nameOf(p)) && nameOf(p).slice(0, 16) >= cutoff)
      .sort((a, b) => (nameOf(a) < nameOf(b) ? -1 : 1))
      .at(-1);
    if (!newest) return fail({ code: "conflict", reason: "gone" }, headers);
    const name = fileName("dossiers", dayOf(stampOf(newest)!.toISOString()));
    return ok({ url: await deps.signUrl(newest, name), fileName: name }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

async function withAttachments(bundle: Bundle, download: Deps["download"]): Promise<Part> {
  const attachments: Attachment[] = [];
  for (const d of attachmentsOf(bundle)) {
    const bytes = await download(d.signedFilePath!).catch(() => null);
    attachments.push({ title: d.title, bytes });
  }
  return { bundle, attachments };
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  let user;
  try {
    user = await deps.getUser(request.headers.get("authorization"));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (!user) return fail({ code: "not_found" }, headers);

  try {
    const minutes = await limit(deps.hit, [`user:${user.id}`], "export-dossier", MAX_EXPORTS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input" }, headers);
  const made = deps.now();
  if ("latest" in parsed.data) return latest(deps, user.id, parsed.data.orgId, headers);

  let parts: Part[];
  let folder: string;
  let title: string;
  let name: string;
  let project: { name: string } | undefined;
  try {
    if ("dossierId" in parsed.data) {
      const bundle = await deps.bundle(user.id, parsed.data.dossierId);
      if (bundle.code === "draft") return fail({ code: "conflict", reason: "draft" }, headers);
      if (bundle.code !== "ok") return fail({ code: "not_found" }, headers);
      const b = bundle as Bundle;
      const content = (b.snapshot.content ?? {}) as Record<string, unknown>;
      parts = [await withAttachments(b, deps.download)];
      folder = `${b.orgId}/${b.bookingId}`;
      title = text("dossier.bundle.title", { name: String(content.personName ?? "") });
      name = fileName("dossier", String(content.personName ?? ""), String(content.projectName ?? ""));
    } else if ("dossierIds" in parsed.data) {
      // A draft, a withdrawn dossier and one you may not read are left out, as the project export does.
      const bundles = await lockedBundles(user.id, [...new Set(parsed.data.dossierIds)], deps.bundle);
      if (!bundles.length) return fail({ code: "conflict", reason: "empty" }, headers);
      // One file, one company: a selection never mixes the dossiers of two companies you work for.
      if (bundles.some((b) => b.orgId !== bundles[0]!.orgId)) return fail({ code: "invalid_input" }, headers);
      if (bundles.length > MAX_DIRECT) {
        deps.waitUntil(inBackground(deps, user.id, bundles, made, siteOrigin(origin, deps.origins)));
        return ok({ busy: true }, headers);
      }
      parts = [];
      for (const b of bundles) parts.push(await withAttachments(b, deps.download));
      folder = selectionFolder(bundles[0]!.orgId, user.id);
      ({ title, name } = selectionName(bundles, made));
    } else {
      const found = await deps.projectDossiers(user.id, parsed.data.projectId);
      if (found.code !== "ok") return fail({ code: "not_found" }, headers);
      const ids = found.dossierIds ?? [];
      if (!ids.length) return fail({ code: "conflict", reason: "empty" }, headers);
      parts = [];
      for (const id of ids) {
        const bundle = await deps.bundle(user.id, id);
        if (bundle.code === "ok") parts.push(await withAttachments(bundle as Bundle, deps.download));
      }
      if (!parts.length) return fail({ code: "conflict", reason: "empty" }, headers);
      folder = `${found.orgId}/${found.projectId}`;
      title = text("dossier.bundle.project.title", { projectName: found.projectName ?? "" });
      name = fileName("dossiers", found.projectName ?? "");
      project = { name: found.projectName ?? "" };
    }
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  let url: string;
  try {
    const bytes = await renderBundle(parts, { at: made, by: parts[0]!.bundle.actorName }, title, project);
    if (bytes.length > MAX_BYTES) return fail({ code: "conflict", reason: "too_large" }, headers);
    url = await deps.signUrl(await store(deps, folder, bytes, made), name);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  return ok({ url, fileName: name }, headers);
}
