import { describe, expect, it } from "vitest";
import type { Bundle } from "../_shared/pdf/bundle.ts";
import { type Deps, fileName, handle, MAX_BYTES } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const DOSSIER = "55555555-5555-4555-8555-555555555555";
const PROJECT = "66666666-6666-4666-8666-666666666666";

const bundle = (id: string, overrides: Partial<Bundle> = {}): Bundle => ({
  code: "ok",
  dossierId: id,
  bookingId: `b-${id}`,
  projectId: PROJECT,
  orgId: "org1",
  projectOrgName: "Podium Noord",
  state: "locked",
  snapshot: { content: { personName: "Sven de Vries", projectName: "Festival Noord", orgName: "Podium Noord" } },
  snapshotHash: "a".repeat(64),
  lockedBy: "Petra Jansen",
  lockedAt: "2099-06-02T10:00:00Z",
  withdrawnBy: null,
  withdrawnAt: null,
  withdrawnReason: null,
  actorName: "Petra Jansen",
  documents: [
    { id: "x1", title: "Opdrachtbevestiging", kind: "agreement", state: "signed", withdrawnAt: null, filePath: "a.pdf", signedFilePath: "a-getekend.pdf", signers: [] },
  ],
  abroad: null,
  timeline: [],
  ...overrides,
});

function setup(options: { user?: boolean; code?: string; project?: { code: string; dossierIds?: string[] }; failDownload?: boolean } = {}) {
  const calls = { bundle: [] as string[], uploaded: [] as string[], removed: [] as string[], signed: [] as Array<[string, string]>, downloads: [] as string[] };
  let size = 0;
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    bundle: async (actor, dossierId) => {
      calls.bundle.push(`${actor}:${dossierId}`);
      return options.code ? { code: options.code } : bundle(dossierId);
    },
    projectDossiers: async () =>
      options.project ? { orgId: "org1", projectId: PROJECT, projectName: "Festival Noord", ...options.project } : { code: "not_found" },
    download: async (path) => {
      calls.downloads.push(path);
      if (options.failDownload) throw new Error("weg");
      const { renderPdf } = await import("../_shared/pdf/confirmation.ts");
      return renderPdf("# Opdrachtbevestiging\n\nGetekend.", "Opdrachtbevestiging", new Date("2099-06-03T08:00:00Z"));
    },
    upload: async (path, bytes) => {
      calls.uploaded.push(path);
      size = bytes.length;
    },
    // One from long ago, one of a colleague a minute ago whose link still holds, and one without a stamp.
    list: async (folder) => [`${folder}/20990101T000000Z-aaaa.pdf`, `${folder}/20990620T092900Z-bbbb.pdf`, `${folder}/anders.pdf`],
    remove: async (paths) => void calls.removed.push(...paths),
    signUrl: async (path, name) => {
      calls.signed.push([path, name]);
      return `https://storage/${path}?download=${name}`;
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-20T09:30:00Z"),
    id: () => "cccc",
  };
  return { deps, calls, size: () => size };
}
const post = (body: unknown) =>
  new Request("https://f/export-dossier", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("export-dossier", () => {
  it("een dossier: de bundel in exports, de vorige weg, een link met een naam", async () => {
    const { deps, calls, size } = setup();
    const res = await (await handle(post({ dossierId: DOSSIER }), deps)).json();
    expect(res.ok).toBe(true);
    expect(res.data.fileName).toBe("dossier-sven-de-vries-festival-noord.pdf");
    expect(calls.bundle).toEqual([`planner-1:${DOSSIER}`]);
    expect(calls.downloads).toEqual(["a-getekend.pdf"]);
    expect(calls.uploaded).toEqual([`org1/b-${DOSSIER}/20990620T093000Z-cccc.pdf`]);
    // Only an export whose link has run out goes; the one of a colleague a minute ago stays.
    expect(calls.removed).toEqual([`org1/b-${DOSSIER}/20990101T000000Z-aaaa.pdf`]);
    expect(calls.signed[0]?.[0]).toBe(calls.uploaded[0]);
    expect(size()).toBeLessThan(MAX_BYTES);
  });

  it("alle dossiers van een project in een bestand", async () => {
    const { deps, calls } = setup({ project: { code: "ok", dossierIds: ["d1", "d2"] } });
    const res = await (await handle(post({ projectId: PROJECT }), deps)).json();
    expect(res.ok).toBe(true);
    expect(res.data.fileName).toBe("dossiers-festival-noord.pdf");
    expect(calls.bundle).toEqual(["planner-1:d1", "planner-1:d2"]);
    expect(calls.uploaded).toEqual([`org1/${PROJECT}/20990620T093000Z-cccc.pdf`]);
  });

  it("een project zonder vastgelegd dossier, of dat je niet mag zien", async () => {
    expect((await (await handle(post({ projectId: PROJECT }), setup({ project: { code: "ok", dossierIds: [] } }).deps)).json()).error).toEqual({ code: "conflict", reason: "empty" });
    expect((await (await handle(post({ projectId: PROJECT }), setup().deps)).json()).error.code).toBe("not_found");
  });

  it("een concept gaat niet; zonder sessie of recht een antwoord", async () => {
    expect((await (await handle(post({ dossierId: DOSSIER }), setup({ code: "draft" }).deps)).json()).error).toEqual({ code: "conflict", reason: "draft" });
    expect((await (await handle(post({ dossierId: DOSSIER }), setup({ code: "not_found" }).deps)).json()).error.code).toBe("not_found");
    expect((await (await handle(post({ dossierId: DOSSIER }), setup({ user: false }).deps)).json()).error.code).toBe("not_found");
    expect((await (await handle(post({ dossierId: DOSSIER, projectId: PROJECT }), setup().deps)).json()).error.code).toBe("invalid_input");
    expect((await (await handle(post({ dossierId: "geen" }), setup().deps)).json()).error.code).toBe("invalid_input");
  });

  it("een getekend document dat niet te halen is, staat in de bundel als niet bijgevoegd", async () => {
    const { deps, calls } = setup({ failDownload: true });
    const res = await (await handle(post({ dossierId: DOSSIER }), deps)).json();
    expect(res.ok).toBe(true);
    expect(calls.uploaded).toHaveLength(1);
  });

  it("de naam van het bestand zonder vreemde tekens", () => {
    expect(fileName("dossier", "Zoë Müller", "Nacht & Dag")).toBe("dossier-zoe-muller-nacht-dag.pdf");
    expect(fileName("")).toBe("dossier.pdf");
  });
});
