import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { exportPaths } from "../_shared/mail/exportMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import type { Bundle } from "../_shared/pdf/bundle.ts";
import { type Deps, fileName, handle, MAX_BYTES, MAX_DIRECT } from "./handle.ts";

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

/** A dossier id of a selection: the number in the last part. */
const id = (n: number) => `77777777-7777-4777-8777-${String(n).padStart(12, "0")}`;
const ORG = "88888888-8888-4888-8888-888888888888";

interface Options {
  user?: boolean;
  code?: string;
  project?: { code: string; dossierIds?: string[] };
  failDownload?: boolean;
  /** Per dossier id what dossier_bundle_as gives, instead of a locked bundle. */
  bundles?: Record<string, Bundle | { code: string }>;
  files?: string[];
  allowed?: boolean;
  ready?: { email: string | null; name: string | null } | null;
  failUpload?: boolean;
}

function setup(options: Options = {}) {
  const calls = {
    bundle: [] as string[],
    uploaded: [] as string[],
    removed: [] as string[],
    signed: [] as Array<[string, string]>,
    downloads: [] as string[],
    listed: [] as string[],
    allowed: [] as string[],
    ready: [] as string[],
    sent: [] as Mail[],
    logged: [] as string[],
    background: [] as Array<Promise<unknown>>,
  };
  let size = 0;
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "petra@podium.nl" }),
    hit: async () => true,
    bundle: async (actor, dossierId) => {
      calls.bundle.push(`${actor}:${dossierId}`);
      if (options.bundles) return options.bundles[dossierId] ?? { code: "not_found" };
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
      if (options.failUpload) throw new Error("vol");
      calls.uploaded.push(path);
      size = bytes.length;
    },
    // One from long ago, one of a colleague a minute ago whose link still holds, and one without a stamp.
    list: async (folder) => {
      calls.listed.push(folder);
      return (options.files ?? ["20990101T000000Z-aaaa.pdf", "20990620T092900Z-bbbb.pdf", "anders.pdf"]).map((f) => `${folder}/${f}`);
    },
    remove: async (paths) => void calls.removed.push(...paths),
    signUrl: async (path, name) => {
      calls.signed.push([path, name]);
      return `https://storage/${path}?download=${name}`;
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-20T09:30:00Z"),
    id: () => "cccc",
    allowed: async (actor, orgId) => {
      calls.allowed.push(`${actor}:${orgId}`);
      return options.allowed ?? true;
    },
    ready: async (actor, orgId) => {
      calls.ready.push(`${actor}:${orgId}`);
      return options.ready === undefined ? { email: "petra@podium.nl", name: "Petra Jansen" } : options.ready;
    },
    send: async (mail) => {
      calls.sent.push(mail);
      return { sent: true };
    },
    waitUntil: (promise) => void calls.background.push(promise),
    log: (message) => void calls.logged.push(message),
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

  it("een selectie van E7: alleen vastgelegde dossiers, in een bestand, in je eigen map", async () => {
    const withdrawn = bundle(id(3), { state: "withdrawn" });
    const { deps, calls } = setup({
      bundles: { [id(1)]: bundle(id(1)), [id(2)]: { code: "draft" }, [id(3)]: withdrawn, [id(4)]: bundle(id(4)) },
    });
    const res = await (await handle(post({ dossierIds: [id(1), id(2), id(3), id(4), id(1), id(5)] }), deps)).json();
    expect(res.ok).toBe(true);
    // Every id once, through dossier_bundle_as with the rights of who asks.
    expect(calls.bundle).toEqual([id(1), id(2), id(3), id(4), id(5)].map((d) => `planner-1:${d}`));
    // A draft, a withdrawn dossier and one not found are left out: two bundles, so two downloads.
    expect(calls.downloads).toEqual(["a-getekend.pdf", "a-getekend.pdf"]);
    expect(res.data.fileName).toBe("dossiers-20-06-2099.pdf");
    expect(calls.uploaded).toEqual(["org1/selection/planner-1/20990620T093000Z-cccc.pdf"]);
    expect(calls.removed).toEqual(["org1/selection/planner-1/20990101T000000Z-aaaa.pdf"]);
    expect(calls.signed[0]).toEqual([calls.uploaded[0], "dossiers-20-06-2099.pdf"]);
    expect(calls.background).toEqual([]);
  });

  it("een selectie van een dossier heet als dat dossier", async () => {
    const { deps } = setup({ bundles: { [id(1)]: bundle(id(1)), [id(2)]: { code: "draft" } } });
    const res = await (await handle(post({ dossierIds: [id(1), id(2)] }), deps)).json();
    expect(res.data.fileName).toBe("dossier-sven-de-vries-festival-noord.pdf");
  });

  it("een selectie zonder vastgelegd dossier, te veel, leeg of van twee bedrijven", async () => {
    const drafts = setup({ bundles: { [id(1)]: { code: "draft" }, [id(2)]: bundle(id(2), { state: "withdrawn" }) } });
    expect((await (await handle(post({ dossierIds: [id(1), id(2)] }), drafts.deps)).json()).error).toEqual({ code: "conflict", reason: "empty" });
    expect(drafts.calls.uploaded).toEqual([]);

    const many = setup();
    const ids = Array.from({ length: 201 }, (_, i) => id(i));
    expect((await (await handle(post({ dossierIds: ids }), many.deps)).json()).error.code).toBe("invalid_input");
    expect(many.calls.bundle).toEqual([]);
    expect((await (await handle(post({ dossierIds: [] }), many.deps)).json()).error.code).toBe("invalid_input");
    expect((await (await handle(post({ dossierIds: ["geen"] }), many.deps)).json()).error.code).toBe("invalid_input");

    const mixed = setup({ bundles: { [id(1)]: bundle(id(1)), [id(2)]: bundle(id(2), { orgId: "org2" }) } });
    expect((await (await handle(post({ dossierIds: [id(1), id(2)] }), mixed.deps)).json()).error.code).toBe("invalid_input");
    expect(mixed.calls.uploaded).toEqual([]);
  });

  it("meer dan twintig: meteen bezig, het bestand op de achtergrond, dan de melding en de mail", async () => {
    const ids = Array.from({ length: MAX_DIRECT + 1 }, (_, i) => id(i));
    const { deps, calls } = setup({ bundles: Object.fromEntries(ids.map((d) => [d, bundle(d)])) });
    let later = new Date("2099-06-20T09:30:00Z");
    deps.now = () => later;
    const res = await (await handle(post({ dossierIds: ids }), deps)).json();
    expect(res).toEqual({ ok: true, data: { busy: true } });
    expect(calls.background).toHaveLength(1);
    // The answer is there before the file: nothing stored yet when the work has not run.
    later = new Date("2099-06-20T09:33:00Z");
    await calls.background[0];
    // Stamped when it was stored, so {latest: true} finds this one.
    expect(calls.uploaded).toEqual(["org1/selection/planner-1/20990620T093300Z-cccc.pdf"]);
    expect(calls.ready).toEqual(["planner-1:org1"]);
    expect(calls.sent).toHaveLength(1);
    const mail = calls.sent[0]!;
    expect(mail.kind).toBe("export.ready");
    expect(mail.to).toBe("petra@podium.nl");
    expect(mail.subject).toBe("Je export staat klaar");
    expect(mail.text).toContain(`${ORIGIN}/dossiers?export=ready`);
    expect(mail.html).toContain(`${ORIGIN}/dossiers?export=ready`);
    // No link to the file itself and no name of a person in the mail.
    expect(calls.signed).toEqual([]);
    expect(mail.text).not.toContain("Sven");
    expect(calls.logged).toEqual([]);
  }, 30_000);

  it("mislukt het op de achtergrond, dan geen melding en geen mail", async () => {
    const ids = Array.from({ length: MAX_DIRECT + 1 }, (_, i) => id(i));
    const { deps, calls } = setup({ bundles: Object.fromEntries(ids.map((d) => [d, bundle(d)])), failUpload: true });
    expect((await (await handle(post({ dossierIds: ids }), deps)).json()).data).toEqual({ busy: true });
    await calls.background[0];
    expect(calls.ready).toEqual([]);
    expect(calls.sent).toEqual([]);
    expect(calls.logged).toHaveLength(1);
  }, 30_000);

  it("de export ophalen: de nieuwste van de laatste dag, alleen als je mag", async () => {
    const files = ["20990619T080000Z-aaaa.pdf", "20990620T091500Z-bbbb.pdf", "20990620T090000Z-dddd.pdf", "anders.pdf"];
    const found = setup({ files });
    const res = await (await handle(post({ latest: true, orgId: ORG }), found.deps)).json();
    expect(res).toEqual({
      ok: true,
      data: { url: `https://storage/${ORG}/selection/planner-1/20990620T091500Z-bbbb.pdf?download=dossiers-20-06-2099.pdf`, fileName: "dossiers-20-06-2099.pdf" },
    });
    expect(found.calls.allowed).toEqual([`planner-1:${ORG}`]);
    expect(found.calls.listed).toEqual([`${ORG}/selection/planner-1`]);
    expect(found.calls.uploaded).toEqual([]);

    // Older than a day, or nothing there: gone.
    const old = setup({ files: ["20990619T092900Z-aaaa.pdf", "anders.pdf"] });
    expect((await (await handle(post({ latest: true, orgId: ORG }), old.deps)).json()).error).toEqual({ code: "conflict", reason: "gone" });
    expect((await (await handle(post({ latest: true, orgId: ORG }), setup({ files: [] }).deps)).json()).error).toEqual({ code: "conflict", reason: "gone" });

    // A project lead or someone of another company: not found, and the folder is never read.
    const refused = setup({ files, allowed: false });
    expect((await (await handle(post({ latest: true, orgId: ORG }), refused.deps)).json()).error.code).toBe("not_found");
    expect(refused.calls.listed).toEqual([]);
    expect(refused.calls.signed).toEqual([]);

    expect((await (await handle(post({ latest: true }), setup().deps)).json()).error.code).toBe("invalid_input");
    expect((await (await handle(post({ latest: false, orgId: ORG }), setup().deps)).json()).error.code).toBe("invalid_input");
  });

  it("het pad in de mail is dat van het register", () => {
    expect(routes.dossiers.path).toBe(exportPaths.dossiers);
  });

  it("de naam van het bestand zonder vreemde tekens", () => {
    expect(fileName("dossier", "Zoë Müller", "Nacht & Dag")).toBe("dossier-zoe-muller-nacht-dag.pdf");
    expect(fileName("")).toBe("dossier.pdf");
  });
});
