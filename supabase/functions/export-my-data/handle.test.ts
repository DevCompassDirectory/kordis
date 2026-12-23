import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { copyPaths } from "../_shared/mail/copyMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import type { MyData } from "../_shared/pdf/copy.ts";
import { decodePDFRawStream, PDFArray, PDFDict, PDFDocument, type PDFHexString, PDFName, PDFRawStream, type PDFString } from "pdf-lib";
import { copyFileName, type Deps, handle, MAX_COPIES_PER_HOUR } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ME = "11111111-1111-4111-8111-111111111111";

/** His own data as my_data_as gives it: company names of his clients and jobs, nothing of another person. */
const data = (): MyData => ({
  profile: { firstName: "Sven", lastName: "de Vries", email: "sven@devries.nl", phone: null, dateOfBirth: null, nationality: null, createdAt: "2099-01-05T10:00:00Z" },
  orgs: [{ name: "De Vries Rigging", kind: "sole_trader", role: "owner" }],
  certificates: [{ type: "VCA Basis", typeKey: "vca", validUntil: "2100-03-01" }],
  insurances: [],
  intake: null,
  terms: [],
  availability: { rules: [], blocks: [] },
  connections: [{ orgName: "Podium Noord", state: "active", sharesPassport: true, since: "2099-03-01T10:00:00Z" }],
  jobs: [{ orgName: "Podium Noord", projectName: "Festival Noord", startsOn: "2099-06-11", endsOn: "2099-06-13", state: "accepted" }],
  legal: [{ document: "terms", version: "2099.1", acceptedAt: "2099-01-05T10:00:00Z" }],
  support: { grants: [], log: [] },
});

/** The attachments of a pdf by name, from the name tree of the catalog. */
async function attachments(bytes: Uint8Array): Promise<Record<string, Uint8Array>> {
  const pdf = await PDFDocument.load(bytes);
  const names = pdf.catalog.lookup(PDFName.of("Names"), PDFDict);
  const tree = names.lookup(PDFName.of("EmbeddedFiles"), PDFDict).lookup(PDFName.of("Names"), PDFArray);
  const out: Record<string, Uint8Array> = {};
  for (let i = 0; i < tree.size(); i += 2) {
    const spec = tree.lookup(i + 1, PDFDict);
    out[(tree.lookup(i) as PDFString | PDFHexString).decodeText()] = decodePDFRawStream(spec.lookup(PDFName.of("EF"), PDFDict).lookup(PDFName.of("F")) as PDFRawStream).decode();
  }
  return out;
}

interface Options {
  user?: boolean;
  data?: MyData | null;
  files?: string[];
  ready?: { email: string | null; name: string | null } | null;
  failUpload?: boolean;
  allowed?: boolean;
}

function setup(options: Options = {}) {
  const calls = {
    myData: [] as string[],
    uploaded: [] as Array<{ path: string; bytes: Uint8Array }>,
    listed: [] as string[],
    signed: [] as Array<[string, string]>,
    ready: [] as string[],
    sent: [] as Mail[],
    logged: [] as string[],
    hits: [] as string[],
    background: [] as Array<Promise<unknown>>,
  };
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: ME, email: "sven@devries.nl" }),
    hit: async (_key, action) => {
      calls.hits.push(action);
      return options.allowed ?? true;
    },
    myData: async (actor) => {
      calls.myData.push(actor);
      return options.data === undefined ? data() : options.data;
    },
    upload: async (path, bytes) => {
      if (options.failUpload) throw new Error("vol");
      calls.uploaded.push({ path, bytes });
    },
    list: async (folder) => {
      calls.listed.push(folder);
      return (options.files ?? []).map((f) => `${folder}/${f}`);
    },
    signUrl: async (path, name) => {
      calls.signed.push([path, name]);
      return `https://storage/${path}?download=${name}`;
    },
    ready: async (actor) => {
      calls.ready.push(actor);
      return options.ready === undefined ? { email: "sven@devries.nl", name: "Sven de Vries" } : options.ready;
    },
    send: async (mail) => {
      calls.sent.push(mail);
      return { sent: true };
    },
    origins: [ORIGIN],
    now: () => new Date("2099-06-20T09:30:00Z"),
    id: () => "cccc",
    waitUntil: (promise) => void calls.background.push(promise),
    log: (message) => void calls.logged.push(message),
  };
  return { deps, calls };
}

const post = (body?: unknown) =>
  new Request("https://f/export-my-data", {
    method: "POST",
    headers: { origin: ORIGIN, authorization: "Bearer jwt" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const call = async (body: unknown, deps: Deps) => (await handle(post(body), deps)).json();

describe("export-my-data", () => {
  it("zonder sessie, met een andere methode of een vreemd verzoek: niets", async () => {
    const none = setup({ user: false });
    expect((await call({}, none.deps)).error.code).toBe("not_found");
    expect(none.calls.background).toEqual([]);
    expect((await (await handle(new Request("https://f/export-my-data", { method: "GET" }), setup().deps)).json()).error.code).toBe("not_found");
    expect((await call({ latest: false }, setup().deps)).error.code).toBe("invalid_input");
    expect((await call({ profileId: ME }, setup().deps)).error.code).toBe("invalid_input");
  });

  it("vraag een kopie: meteen bezig, dan het bestand, de melding en de mail", async () => {
    const { deps, calls } = setup();
    let later = new Date("2099-06-20T09:30:00Z");
    deps.now = () => later;
    expect(await call({}, deps)).toEqual({ ok: true, data: { busy: true } });
    // The answer is there before the file: nothing stored yet.
    expect(calls.background).toHaveLength(1);
    expect(calls.uploaded).toEqual([]);
    later = new Date("2099-06-20T09:31:00Z");
    await calls.background[0];

    expect(calls.myData).toEqual([ME]);
    expect(calls.uploaded.map((u) => u.path)).toEqual([`${ME}/copy/20990620T093100Z-cccc.pdf`]);
    // The pdf holds the data as gegevens.json, exactly as my_data_as gave it.
    const files = await attachments(calls.uploaded[0]!.bytes);
    expect(JSON.parse(new TextDecoder().decode(files["gegevens.json"]))).toEqual(data());
    expect(calls.ready).toEqual([ME]);
    expect(calls.sent).toHaveLength(1);
    const mail = calls.sent[0]!;
    expect(mail.kind).toBe("copy.ready");
    expect(mail.to).toBe("sven@devries.nl");
    expect(mail.toName).toBe("Sven de Vries");
    expect(mail.subject).toBe("De kopie van je gegevens staat klaar");
    expect(mail.text).toContain("Je kunt hem zeven dagen ophalen.");
    expect(mail.text).toContain(`Kopie ophalen: ${ORIGIN}/instellingen/privacy`);
    expect(mail.html).toContain(`${ORIGIN}/instellingen/privacy`);
    // No link to the file itself and nothing of the copy in the mail.
    expect(calls.signed).toEqual([]);
    expect(mail.text).not.toContain("Podium");
    expect(calls.logged).toEqual([]);
  });

  it("een leeg verzoek start ook een kopie", async () => {
    const { deps, calls } = setup();
    expect((await (await handle(post(), deps)).json()).data).toEqual({ busy: true });
    expect(calls.background).toHaveLength(1);
  });

  it("vaker dan vijf keer per uur: wachten", async () => {
    const { deps, calls } = setup({ allowed: false });
    const res = await call({}, deps);
    expect(res.error.code).toBe("rate_limited");
    expect(res.error.minutes).toBeGreaterThan(0);
    expect(calls.hits).toEqual(["export-my-data"]);
    expect(calls.background).toEqual([]);
    expect(MAX_COPIES_PER_HOUR).toBe(5);
  });

  it("mislukt het op de achtergrond, dan geen melding en geen mail, en alleen het id in het logboek", async () => {
    const { deps, calls } = setup({ failUpload: true });
    await call({}, deps);
    await calls.background[0];
    expect(calls.ready).toEqual([]);
    expect(calls.sent).toEqual([]);
    expect(calls.logged).toEqual([`export-my-data: the copy of ${ME} failed`]);
    expect(calls.logged.join(" ")).not.toContain("sven@devries.nl");
  });

  it("is het account weg, dan geen bestand en geen mail", async () => {
    const gone = setup({ data: null });
    await call({}, gone.deps);
    await gone.calls.background[0];
    expect(gone.calls.uploaded).toEqual([]);
    expect(gone.calls.sent).toEqual([]);

    const noAddress = setup({ ready: null });
    await call({}, noAddress.deps);
    await noAddress.calls.background[0];
    expect(noAddress.calls.uploaded).toHaveLength(1);
    expect(noAddress.calls.sent).toEqual([]);
  });

  it("kopie bewaren: de nieuwste van de laatste zeven dagen, met de dag tot wanneer", async () => {
    const files = ["20990614T080000Z-aaaa.pdf", "20990618T091500Z-bbbb.pdf", "20990615T090000Z-dddd.pdf", "anders.pdf"];
    const { deps, calls } = setup({ files });
    const res = await call({ latest: true }, deps);
    expect(res).toEqual({
      ok: true,
      data: {
        url: `https://storage/${ME}/copy/20990618T091500Z-bbbb.pdf?download=kordis-gegevens-18-06-2099.pdf`,
        fileName: "kordis-gegevens-18-06-2099.pdf",
        until: "2099-06-25T09:15:00.000Z",
      },
    });
    expect(calls.listed).toEqual([`${ME}/copy`]);
    // Fetching does not count against the limit of starting a copy, and starts nothing.
    expect(calls.hits).toEqual([]);
    expect(calls.uploaded).toEqual([]);
  });

  it("na zeven dagen is de kopie weg", async () => {
    // Made 2099-06-13 09:30: exactly seven days before now, so gone.
    const old = setup({ files: ["20990613T093000Z-aaaa.pdf", "20990601T080000Z-bbbb.pdf", "anders.pdf"] });
    expect((await call({ latest: true }, old.deps)).error).toEqual({ code: "conflict", reason: "gone" });
    expect(old.calls.signed).toEqual([]);
    expect((await call({ latest: true }, setup({ files: [] }).deps)).error).toEqual({ code: "conflict", reason: "gone" });
    // A minute younger, and it is still there.
    const young = setup({ files: ["20990613T093100Z-aaaa.pdf"] });
    expect((await call({ latest: true }, young.deps)).data.until).toBe("2099-06-20T09:31:00.000Z");
  });

  it("de naam van het bestand zonder vreemde tekens", () => {
    expect(copyFileName(new Date("2099-12-31T23:30:00Z"))).toBe("kordis-gegevens-01-01-2100.pdf");
    expect(copyFileName(new Date("2099-06-18T09:15:00Z"))).toMatch(/^[a-z0-9-]+\.pdf$/);
  });

  it("het pad in de mail is dat van het register", () => {
    expect(routes.settingsPrivacy.path).toBe(copyPaths.privacy);
  });
});
