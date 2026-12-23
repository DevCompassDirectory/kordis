// export-dossier: De bundel als pdf (step 2.16, E8 7, E4 3, DATABASE 7.1, ARCHITECTUUR 3.78). With a session
// only; owner or planner of the company that hires. One dossier that was locked, or all locked dossiers of a
// project in one file. The bundle goes to the bucket exports and the answer is a link of five minutes; the
// export before it, of the same job or project, goes. Reading never asks for an entitlement: this works after
// the subscription has ended too (BOUWPLAN 2.16).
import { z } from "zod";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { attachmentsOf, type Attachment, type Bundle, type Part, renderBundle } from "../_shared/pdf/bundle.ts";
import { text } from "../_shared/pdf/confirmation.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_EXPORTS_PER_HOUR = 30;
/** The limit of the bucket exports (0006): a bigger file is not stored. */
export const MAX_BYTES = 10 * 1024 * 1024;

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
}

/** How long the link to an export holds (storage.ts): an older export can go, a newer one is still in use. */
export const LINK_SECONDS = 300;

const schema = z.union([z.object({ dossierId: z.string().uuid() }).strict(), z.object({ projectId: z.string().uuid() }).strict()]);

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
    const path = `${folder}/${stamp(made)}-${deps.id()}.pdf`;
    await deps.upload(path, bytes);
    // An export from before this one goes, so a bucket of old copies does not grow (ARCHITECTUUR 3.78). Only
    // one whose link has run out: a colleague may have one open that is a minute old.
    const before = await deps.list(folder).catch(() => [] as string[]);
    const cutoff = stamp(new Date(made.getTime() - LINK_SECONDS * 1000));
    const old = before.filter((p) => {
      const name = p.slice(p.lastIndexOf("/") + 1);
      return /^\d{8}T\d{6}Z/.test(name) && name.slice(0, 16) < cutoff;
    });
    await deps.remove(old).catch(() => undefined);
    url = await deps.signUrl(path, name);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  return ok({ url, fileName: name }, headers);
}
