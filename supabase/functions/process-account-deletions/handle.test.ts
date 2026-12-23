import { describe, expect, it } from "vitest";
import { hasSecret, userSoftDeleter } from "../_shared/admin.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { type Entry, listAll, PAGE, storagePage } from "./files.ts";
import { type Claimed, type Deps, foldersOf, handle, REMOVE_CHUNK } from "./handle.ts";

const SECRET = "geheim-van-de-cron-0123456789";
const SVEN = "11111111-1111-4111-8111-111111111111";
const ANNA = "22222222-2222-4222-8222-222222222222";
const ORG = "33333333-3333-4333-8333-333333333333";

// The second night: finish. The first night (close) is svenClose.
const sven: Claimed = { profileId: SVEN, stage: "finish", email: "sven@rigging.nl", name: "Sven", soleTraderOrgIds: [ORG] };
const svenClose: Claimed = { ...sven, stage: "close" };
const anna: Claimed = { profileId: ANNA, stage: "finish", email: "anna@licht.nl", name: "Anna", soleTraderOrgIds: [] };

/** A bucket as a list of paths: listAll gives every path under the folder. */
type Buckets = Record<string, string[]>;

function setup(options: { claimed?: Claimed[]; buckets?: Buckets; expired?: string[]; failList?: string; failAuth?: string; failLoginClosed?: string; failFinish?: string; finishedBefore?: string[] } = {}) {
  const buckets: Buckets = options.buckets ?? {
    certificates: [`${SVEN}/vca.pdf`, `${SVEN}/oud/bhv.pdf`, `${ANNA}/vca.pdf`],
    avatars: [`${SVEN}/foto.png`],
    insurances: [`${ORG}/polis.pdf`, "44444444-4444-4444-8444-444444444444/polis.pdf"],
    exports: [`${SVEN}/copy/20261201-ab12.pdf`, `${SVEN}/dossiers/bundel.pdf`],
  };
  const removed: Array<{ bucket: string; paths: string[] }> = [];
  const softDeleted: string[] = [];
  const finished: string[] = [];
  const closed: string[] = [];
  const mails: Mail[] = [];
  /** The order of the calls that matter: soft delete, login closed, finish and the mail. */
  const calls: string[] = [];
  const logs: string[] = [];
  const deps: Deps = {
    secret: SECRET,
    claim: async () => options.claimed ?? [sven],
    listAll: async (bucket, folder) => {
      if (options.failList && folder.startsWith(options.failList)) throw new Error("storage list: 500");
      return (buckets[bucket] ?? []).filter((path) => path.startsWith(`${folder}/`));
    },
    remove: async (bucket, paths) => void removed.push({ bucket, paths }),
    softDelete: async (id) => {
      if (id === options.failAuth) throw new Error("auth soft delete: 500");
      softDeleted.push(id);
      calls.push(`softDelete ${id}`);
    },
    loginClosed: async (id) => {
      if (id === options.failLoginClosed) throw new Error("login closed: 500");
      closed.push(id);
      calls.push(`loginClosed ${id}`);
    },
    finish: async (id) => {
      if (id === options.failFinish) throw new Error("finish: 500");
      calls.push(`finish ${id}`);
      if (options.finishedBefore?.includes(id)) return false;
      finished.push(id);
      return true;
    },
    send: async (mail) => {
      mails.push(mail);
      calls.push(`mail ${mail.to}`);
      return { sent: true };
    },
    expiredCopies: async () => options.expired ?? [],
    log: (message) => void logs.push(message),
  };
  return { deps, removed, softDeleted, finished, closed, mails, logs, calls };
}

const post = (authorization?: string, method = "POST") =>
  new Request("https://f/process-account-deletions", { method, headers: authorization ? { authorization } : {} });

describe("process-account-deletions", () => {
  it("de eerste nacht (close): bestanden weg, het account zacht weg en account_login_closed; geen finish en geen mail", async () => {
    const { deps, removed, softDeleted, closed, finished, mails, calls } = setup({ claimed: [svenClose] });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 1, failed: 0, copiesRemoved: 0 });
    expect(removed.map((r) => r.bucket)).toEqual(["certificates", "avatars", "insurances", "exports"]);
    expect(softDeleted).toEqual([SVEN]);
    expect(closed).toEqual([SVEN]);
    expect(finished).toHaveLength(0);
    expect(mails).toHaveLength(0);
    expect(calls).toEqual([`softDelete ${SVEN}`, `loginClosed ${SVEN}`]);
  });

  it("de tweede nacht (finish): bestanden en account opnieuw, dan finish en pas daarna de mail; geen account_login_closed", async () => {
    const { deps, removed, closed, calls } = setup({ claimed: [sven] });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 1, failed: 0, copiesRemoved: 0 });
    expect(removed.map((r) => r.bucket)).toEqual(["certificates", "avatars", "insurances", "exports"]);
    expect(closed).toHaveLength(0);
    expect(calls).toEqual([`softDelete ${SVEN}`, `finish ${SVEN}`, "mail sven@rigging.nl"]);
  });

  it("finish geeft false (een andere run was eerst): geen tweede mail, en toch verwerkt", async () => {
    const { deps, mails, calls, logs } = setup({ claimed: [sven, anna], finishedBefore: [SVEN] });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 2, failed: 0, copiesRemoved: 0 });
    expect(mails.map((m) => m.to)).toEqual(["anna@licht.nl"]);
    expect(calls).toEqual([`softDelete ${SVEN}`, `finish ${SVEN}`, `softDelete ${ANNA}`, `finish ${ANNA}`, "mail anna@licht.nl"]);
    expect(logs).toHaveLength(0);
  });

  it("close: lukt het zacht weghalen niet, dan geen account_login_closed, en mislukt", async () => {
    const { deps, closed, finished, mails, logs } = setup({ claimed: [svenClose, { ...anna, stage: "close" }], failAuth: SVEN });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 1, failed: 1, copiesRemoved: 0 });
    expect(closed).toEqual([ANNA]);
    expect(finished).toHaveLength(0);
    expect(mails).toHaveLength(0);
    expect(logs).toEqual([`process-account-deletions: auth failed for ${SVEN}`]);
  });

  it("close: een bestand blijft staan, dan gaat de toegang toch dicht, maar telt het als mislukt", async () => {
    const { deps, closed, mails } = setup({ claimed: [svenClose], failList: SVEN });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 0, failed: 1, copiesRemoved: 0 });
    expect(closed).toEqual([SVEN]);
    expect(mails).toHaveLength(0);
  });

  it("close: account_login_closed lukt niet, dan mislukt, zonder adres in de log", async () => {
    const { deps, logs, mails } = setup({ claimed: [svenClose], failLoginClosed: SVEN });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 0, failed: 1, copiesRemoved: 0 });
    expect(logs).toEqual([`process-account-deletions: login closed failed for ${SVEN}`]);
    expect(mails).toHaveLength(0);
  });

  it("een onbekende stage telt als close: nooit finish of mail per ongeluk", async () => {
    const { deps, closed, finished, mails } = setup({ claimed: [{ ...sven, stage: undefined as unknown as Claimed["stage"] }] });
    await handle(post(`Bearer ${SECRET}`), deps);
    expect(closed).toEqual([SVEN]);
    expect(finished).toHaveLength(0);
    expect(mails).toHaveLength(0);
  });

  it("klaar: de database hoort het en de mail gaat; mislukt een stap, dan niet, zodat het de volgende nacht opnieuw gaat", async () => {
    const good = setup();
    expect((await handle(post(`Bearer ${SECRET}`), good.deps)).status).toBe(200);
    expect(good.finished).toEqual([sven.profileId]);
    expect(good.mails).toHaveLength(1);

    const files = setup({ failList: sven.profileId });
    await handle(post(`Bearer ${SECRET}`), files.deps);
    expect(files.finished).toHaveLength(0);
    expect(files.mails).toHaveLength(0);

    const auth = setup({ failAuth: sven.profileId });
    await handle(post(`Bearer ${SECRET}`), auth.deps);
    expect(auth.finished).toHaveLength(0);
    expect(auth.mails).toHaveLength(0);

    const finish = setup({ failFinish: sven.profileId });
    const body = await (await handle(post(`Bearer ${SECRET}`), finish.deps)).json();
    expect(body.data.failed).toBe(1);
    expect(finish.mails).toHaveLength(0);
    expect(finish.logs.join(" ")).toContain(`finish failed for ${sven.profileId}`);
    expect(finish.logs.join(" ")).not.toContain("@");
  });

  it("zonder geheim, met een verkeerd geheim of zonder POST: bestaat niet, en er gebeurt niets", async () => {
    for (const request of [post(), post(`Bearer ${SECRET}x`), post("Bearer jwt-van-een-gebruiker"), post(`Bearer ${SECRET}`, "GET")]) {
      const { deps, removed, softDeleted } = setup();
      let claimed = false;
      deps.claim = async () => ((claimed = true), []);
      const response = await handle(request, deps);
      expect(response.status).toBe(404);
      expect((await response.json()).error.code).toBe("not_found");
      expect(claimed).toBe(false);
      expect(removed).toHaveLength(0);
      expect(softDeleted).toHaveLength(0);
    }
  });

  it("zonder CRON_SECRET in de omgeving: ook een lege token komt er niet door", async () => {
    const { deps } = setup();
    deps.secret = "";
    expect((await handle(post("Bearer "), deps)).status).toBe(404);
    expect((await handle(post("Bearer x"), deps)).status).toBe(404);
  });

  it("verwijdert de bestanden van de persoon, en alleen die", async () => {
    const { deps, removed } = setup();
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res).toEqual({ ok: true, data: { processed: 1, failed: 0, copiesRemoved: 0 } });
    expect(removed).toEqual([
      { bucket: "certificates", paths: [`${SVEN}/vca.pdf`, `${SVEN}/oud/bhv.pdf`] },
      { bucket: "avatars", paths: [`${SVEN}/foto.png`] },
      { bucket: "insurances", paths: [`${ORG}/polis.pdf`] },
      { bucket: "exports", paths: [`${SVEN}/copy/20261201-ab12.pdf`] },
    ]);
  });

  it("de mappen: certificaten, avatar, verzekeringen per eenmanszaak en zijn kopieën", () => {
    expect(foldersOf({ ...sven, soleTraderOrgIds: [ORG, "o2"] })).toEqual([
      ["certificates", SVEN],
      ["avatars", SVEN],
      ["insurances", ORG],
      ["insurances", "o2"],
      ["exports", `${SVEN}/copy`],
    ]);
  });

  it("zet het account zacht weg en mailt het oude adres, zonder knop en zonder link naar de instellingen", async () => {
    const { deps, softDeleted, mails } = setup();
    await handle(post(`Bearer ${SECRET}`), deps);
    expect(softDeleted).toEqual([SVEN]);
    const mail = mails[0]!;
    expect(mail.kind).toBe("delete.done");
    expect(mail.to).toBe("sven@rigging.nl");
    expect(mail.subject).toBe("Je account is verwijderd");
    expect(mail.text).toContain("Je paspoort, certificaten, intake en voorwaarden zijn weg.");
    expect(mail.text).not.toContain("http");
    expect(mail.html).not.toContain("<a ");
    expect(mail.text).not.toContain("Kies welke mails je krijgt");
  });

  it("een fout bij een persoon stopt de volgende niet, en de log noemt alleen het profiel", async () => {
    const { deps, softDeleted, mails, logs } = setup({ claimed: [sven, anna], failList: SVEN });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 1, failed: 1, copiesRemoved: 0 });
    // De toegang gaat ook dicht als er een bestand bleef staan; de mail dat alles weg is, gaat niet.
    expect(softDeleted).toEqual([SVEN, ANNA]);
    expect(mails.map((m) => m.to)).toEqual(["anna@licht.nl"]);
    expect(logs).toEqual([`process-account-deletions: files failed for ${SVEN}`]);
    expect(logs.join(" ")).not.toContain("sven@");
    expect(logs.join(" ")).not.toContain("Sven");
  });

  it("het account weghalen lukt niet: geteld als mislukt, geen mail, de volgende gaat door", async () => {
    const { deps, mails, logs } = setup({ claimed: [sven, anna], failAuth: SVEN });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 1, failed: 1, copiesRemoved: 0 });
    expect(mails.map((m) => m.to)).toEqual(["anna@licht.nl"]);
    expect(logs).toEqual([`process-account-deletions: auth failed for ${SVEN}`]);
  });

  it("niemand aan de beurt: alleen de oude kopieën gaan weg", async () => {
    const expired = [`${SVEN}/copy/20261201-ab12.pdf`, `${ANNA}/copy/20261130-cd34.pdf`];
    const { deps, removed, softDeleted, mails } = setup({ claimed: [], expired });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data).toEqual({ processed: 0, failed: 0, copiesRemoved: 2 });
    expect(removed).toEqual([{ bucket: "exports", paths: expired }]);
    expect(softDeleted).toHaveLength(0);
    expect(mails).toHaveLength(0);
  });

  it("veel paden: weg in delen die de Storage API aankan", async () => {
    const expired = Array.from({ length: REMOVE_CHUNK + 5 }, (_, i) => `p/copy/${i}.pdf`);
    const { deps, removed } = setup({ claimed: [], expired });
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res.data.copiesRemoved).toBe(REMOVE_CHUNK + 5);
    expect(removed.map((r) => r.paths.length)).toEqual([REMOVE_CHUNK, 5]);
  });

  it("de oude kopieën lukken niet: de run antwoordt toch, met nul", async () => {
    const { deps, logs } = setup({ claimed: [] });
    deps.expiredCopies = async () => {
      throw new Error("db");
    };
    const res = await (await handle(post(`Bearer ${SECRET}`), deps)).json();
    expect(res).toEqual({ ok: true, data: { processed: 0, failed: 0, copiesRemoved: 0 } });
    expect(logs).toEqual(["process-account-deletions: expired copies failed"]);
  });

  it("de database valt weg bij het ophalen: unavailable, en niemand wordt aangeraakt", async () => {
    const { deps, softDeleted } = setup();
    deps.claim = async () => {
      throw new Error("db");
    };
    expect((await (await handle(post(`Bearer ${SECRET}`), deps)).json()).error.code).toBe("unavailable");
    expect(softDeleted).toHaveLength(0);
  });
});

describe("de bestanden in een map, ook dieper", () => {
  it("gaat in elke map, en bladert per duizend", async () => {
    const tree: Record<string, Entry[]> = {
      [SVEN]: [
        { name: "vca.pdf", id: "1" },
        { name: "oud", id: null },
      ],
      [`${SVEN}/oud`]: [
        { name: "bhv.pdf", id: "2" },
        { name: "nog-ouder", id: null },
      ],
      [`${SVEN}/oud/nog-ouder`]: [{ name: "ehbo.pdf", id: "3" }],
    };
    const calls: Array<[string, string, number]> = [];
    const paths = await listAll(
      async (bucket, folder, offset, limit) => {
        calls.push([bucket, folder, offset]);
        expect(limit).toBe(PAGE);
        return tree[folder] ?? [];
      },
      "certificates",
      SVEN,
    );
    expect(paths).toEqual([`${SVEN}/vca.pdf`, `${SVEN}/oud/bhv.pdf`, `${SVEN}/oud/nog-ouder/ehbo.pdf`]);
    expect(calls.every(([bucket]) => bucket === "certificates")).toBe(true);

    const full = Array.from({ length: PAGE }, (_, i) => ({ name: `${i}.pdf`, id: `${i}` }));
    const offsets: number[] = [];
    const many = await listAll(async (_b, _f, offset) => (offsets.push(offset), offset === 0 ? full : [{ name: "laatste.pdf", id: "x" }]), "exports", "p/copy");
    expect(many).toHaveLength(PAGE + 1);
    expect(offsets).toEqual([0, PAGE]);
  });

  it("de vraag aan de Storage API", async () => {
    const requests: Array<{ url: string; init: RequestInit }> = [];
    const page = storagePage("https://p.supabase.co", "service", async (url, init) => {
      requests.push({ url: String(url), init: init! });
      return Response.json([{ name: "a.pdf", id: "1" }]);
    });
    expect(await page("avatars", SVEN, 0, PAGE)).toEqual([{ name: "a.pdf", id: "1" }]);
    expect(requests[0]!.url).toBe("https://p.supabase.co/storage/v1/object/list/avatars");
    expect(JSON.parse(String(requests[0]!.init.body))).toEqual({ prefix: SVEN, limit: PAGE, offset: 0 });
    const failing = storagePage("https://p.supabase.co", "service", async () => new Response("", { status: 500 }));
    await expect(failing("avatars", SVEN, 0, PAGE)).rejects.toThrow("storage list: 500");
  });
});

describe("_shared/admin", () => {
  it("zacht weghalen: DELETE met should_soft_delete, een fout van GoTrue gooit, al weg telt als klaar", async () => {
    const requests: Array<{ url: string; init: RequestInit }> = [];
    const softDelete = userSoftDeleter("https://p.supabase.co", "service", async (url, init) => {
      requests.push({ url: String(url), init: init! });
      return new Response("{}", { status: 200 });
    });
    await softDelete(SVEN);
    expect(requests[0]!.url).toBe(`https://p.supabase.co/auth/v1/admin/users/${SVEN}`);
    expect(requests[0]!.init.method).toBe("DELETE");
    expect(JSON.parse(String(requests[0]!.init.body))).toEqual({ should_soft_delete: true });
    expect(requests[0]!.init.headers).toMatchObject({ apikey: "service", Authorization: "Bearer service" });

    const failing = userSoftDeleter("https://p.supabase.co", "service", async () => new Response("{}", { status: 500 }));
    await expect(failing(SVEN)).rejects.toThrow("auth soft delete: 500");
    // A second night after an earlier try: the user is already gone, and that counts as done.
    const gone = userSoftDeleter("https://p.supabase.co", "service", async () => new Response("{}", { status: 404 }));
    await expect(gone(SVEN)).resolves.toBeUndefined();
  });

  it("hasSecret: alleen precies het geheim", () => {
    expect(hasSecret(`Bearer ${SECRET}`, SECRET)).toBe(true);
    expect(hasSecret(`Bearer ${SECRET}a`, SECRET)).toBe(false);
    expect(hasSecret(`Bearer ${SECRET.slice(1)}`, SECRET)).toBe(false);
    expect(hasSecret(SECRET, SECRET)).toBe(false);
    expect(hasSecret(null, SECRET)).toBe(false);
    expect(hasSecret(`Bearer ${SECRET}`, "")).toBe(false);
  });
});
