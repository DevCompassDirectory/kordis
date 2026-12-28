// delete-project: Project verwijderen, voor de pilot (ARCHITECTUUR 3.141). With a session only; the owner or
// planner of the company, with the name of the project typed as it stands, and only while the setting
// project_delete_enabled is on. The project goes with everything that hangs on it; then the files of its
// documents leave the storage. No mail goes out.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_DELETIONS_PER_HOUR = 30;

export interface Deleted {
  code: string;
  paths?: string[];
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  remove: (actor: string, projectId: string, name: string) => Promise<Deleted>;
  removeFiles: (paths: string[]) => Promise<void>;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ projectId: z.string().uuid(), name: z.string().trim().min(1).max(200) });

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "delete-project", MAX_DELETIONS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0] === "projectId" ? "projectId" : "name";
    return fail({ code: "invalid_input", field }, headers);
  }

  let result: Deleted;
  try {
    result = await deps.remove(user.id, parsed.data.projectId, parsed.data.name);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  // A typed name that is not the name: the field says so. Switched off: it is not there to delete.
  if (result.code === "name_mismatch") return fail({ code: "invalid_input", field: "name" }, headers);
  if (result.code !== "ok") return fail({ code: result.code === "disabled" ? "locked" : "not_found" }, headers);

  // The rows are gone; a file that stays behind is read by nothing, so a failure here does not undo it.
  try {
    await deps.removeFiles(result.paths ?? []);
  } catch {
    // Left for the storage, as with the cleanup scripts.
  }
  return ok({ projectId: parsed.data.projectId }, headers);
}
