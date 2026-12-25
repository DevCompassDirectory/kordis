import { describe, expect, it } from "vitest";
import type { Db } from "../db.ts";
import { paths as routes } from "../../../../src/core/routing/paths.ts";
import { brevoSender, isDeletedAddress, isTestAddress, loggedSender, mailGroup, SETTINGS_PATH, type Mail, type SendMail } from "./send.ts";

const PROFILE = "11111111-1111-4111-8111-111111111111";

/** A mail_log that keeps its rows. */
function fakeLog(): { db: Pick<Db, "insert">; rows: Array<Record<string, unknown>>; tables: string[] } {
  const rows: Array<Record<string, unknown>> = [];
  const tables: string[] = [];
  const db: Pick<Db, "insert"> = {
    insert: async <T>(table: string, row: Record<string, unknown>) => {
      tables.push(table);
      rows.push(row);
      return undefined as T;
    },
  };
  return { db, rows, tables };
}

const mail = (to: string): Mail => ({ kind: "inquiry.remind", to, subject: "Onderwerp", text: "Tekst", html: "<p>Tekst</p>" });

describe("een verwijderd adres krijgt nooit een mail", () => {
  it("herkent het adres dat de database een verwijderd profiel geeft, en alleen dat", () => {
    expect(isDeletedAddress(`${PROFILE}@verwijderd.invalid`)).toBe(true);
    expect(isDeletedAddress(` ${PROFILE}@VERWIJDERD.invalid `)).toBe(true);
    expect(isDeletedAddress("sven@rigging.nl")).toBe(false);
    expect(isDeletedAddress("verwijderd.invalid@rigging.nl")).toBe(false);
  });

  it("loggedSender: niet verstuurd, de dienst niet gevraagd en geen regel in mail_log", async () => {
    let asked = false;
    const send: SendMail = async () => ((asked = true), { sent: true });
    const { db, rows } = fakeLog();
    const result = await loggedSender(send, db)(mail(`${PROFILE}@verwijderd.invalid`));
    expect(result.sent).toBe(false);
    expect(asked).toBe(false);
    expect(rows).toHaveLength(0);
    expect(JSON.stringify(result)).not.toContain("@");
  });

  it("brevoSender: gaat niet naar Brevo, ook niet direct gebruikt", async () => {
    let fetched = false;
    const result = await brevoSender("key", "Kordis <hallo@example.nl>", async () => ((fetched = true), Response.json({ messageId: "m" })))(
      mail(`${PROFILE}@verwijderd.invalid`),
    );
    expect(result.sent).toBe(false);
    expect(fetched).toBe(false);
  });

  it("een gewoon adres gaat wel, met zijn regel in mail_log", async () => {
    const { db, rows } = fakeLog();
    const send = loggedSender(brevoSender("key", "Kordis <hallo@example.nl>", async () => Response.json({ messageId: "m" })), db);
    expect((await send(mail("sven@rigging.nl"))).sent).toBe(true);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.to_email).toBe("sven@rigging.nl");
  });
});

describe("een mail aan het testdomein gaat in de brievenbus van de test", () => {
  it("herkent alleen het testdomein", () => {
    expect(isTestAddress("e2e-1-zzp@kordis-proef.invalid")).toBe(true);
    expect(isTestAddress(" E2E-1-ZZP@Kordis-Proef.invalid ")).toBe(true);
    expect(isTestAddress("sven@rigging.nl")).toBe(false);
    expect(isTestAddress("kordis-proef.invalid@rigging.nl")).toBe(false);
  });

  it("loggedSender: naar test_mails met de tekst, de dienst niet gevraagd, en een regel in mail_log", async () => {
    let asked = false;
    const send: SendMail = async () => ((asked = true), { sent: true });
    const { db, rows, tables } = fakeLog();
    const result = await loggedSender(send, db)(mail("E2E-1-zzp@kordis-proef.invalid"));
    expect(result).toEqual({ sent: true, providerId: "test" });
    expect(asked).toBe(false);
    expect(tables).toEqual(["test_mails", "mail_log"]);
    expect(rows[0]).toEqual({ kind: "inquiry.remind", to_email: "e2e-1-zzp@kordis-proef.invalid", subject: "Onderwerp", text: "Tekst" });
    expect(rows[1]).toMatchObject({ status: "sent", provider_id: "test" });
  });

  it("brevoSender: een adres op .invalid gaat nooit naar Brevo", async () => {
    let asked = false;
    const doFetch = (async () => ((asked = true), new Response("{}"))) as unknown as typeof fetch;
    const result = await brevoSender("key", "Kordis <hallo@example.nl>", doFetch)(mail("iemand@ergens.invalid"));
    expect(result.sent).toBe(false);
    expect(asked).toBe(false);
  });
});

describe("de voorkeuren voor mail (H5, stap 3.3)", () => {
  const job = (to: string): Mail => ({ kind: "job.accepted", to, subject: "Onderwerp", text: "Tekst", html: "<html><body><p>Tekst</p></body></html>" });

  function withPreference(wanted: boolean | "fails") {
    const log = fakeLog();
    const asked: Array<Record<string, unknown>> = [];
    const db = {
      ...log.db,
      rpc: async <T>(name: string, args: Record<string, unknown>) => {
        asked.push({ name, ...args });
        if (wanted === "fails") throw new Error("rpc 500");
        return wanted as T;
      },
    };
    return { ...log, db, asked };
  }

  it("een groep: alleen de mails die je kunt uitzetten, nooit een termijn, tekenen of je account", () => {
    expect(mailGroup("job.accepted")).toBe("booking");
    expect(mailGroup("sign.signed")).toBe("dossier");
    expect(mailGroup("terms.proposed")).toBe("network");
    expect(mailGroup("inquiry.closed")).toBe("inquiry");
    expect(mailGroup("inquiry.assigned")).toBe("inquiry");
    expect(mailGroup("inquiry.assignedShifts")).toBe("inquiry");
    expect(mailGroup("member.declined")).toBe("account");
    for (const always of ["deadline.certificate", "sign.request", "job.invite", "job.reminder", "job.inviteShifts", "inquiry.received", "inquiry.receivedShifts", "auth.reset", "export.ready", "delete.requested"]) {
      expect(mailGroup(always)).toBeNull();
    }
  });

  it("een groep die uit staat: niet verstuurd en geen regel", async () => {
    let sent = false;
    const { db, rows, asked } = withPreference(false);
    const result = await loggedSender(async () => ((sent = true), { sent: true }), db, { settingsUrl: "https://k.example/instellingen/meldingen" })(job("sven@rigging.nl"));
    expect(result).toEqual({ sent: false, error: "turned off" });
    expect(sent).toBe(false);
    expect(rows).toHaveLength(0);
    expect(asked).toEqual([{ name: "mail_wanted", p_email: "sven@rigging.nl", p_group: "booking" }]);
  });

  it("aan: verstuurd, met onderaan de link naar de voorkeuren", async () => {
    const out: Mail[] = [];
    const { db } = withPreference(true);
    await loggedSender(async (mail) => (out.push(mail), { sent: true }), db, { settingsUrl: "https://k.example/instellingen/meldingen" })(job("sven@rigging.nl"));
    expect(out[0]!.text).toContain("Kies welke mails je krijgt: https://k.example/instellingen/meldingen");
    expect(out[0]!.html).toContain('href="https://k.example/instellingen/meldingen"');
    expect(out[0]!.html.indexOf("instellingen/meldingen")).toBeLessThan(out[0]!.html.indexOf("</body>"));
  });

  it("lukt het vragen niet, dan gaat de mail toch", async () => {
    const out: Mail[] = [];
    const { db } = withPreference("fails");
    const result = await loggedSender(async (mail) => (out.push(mail), { sent: true }), db, { settingsUrl: "" })(job("sven@rigging.nl"));
    expect(result.sent).toBe(true);
    expect(out[0]!.text).not.toContain("Kies welke mails");
  });

  it("een mail die altijd gaat: niets gevraagd en geen link", async () => {
    const out: Mail[] = [];
    const { db, asked } = withPreference(false);
    await loggedSender(async (mail) => (out.push(mail), { sent: true }), db, { settingsUrl: "https://k.example/instellingen/meldingen" })({ ...job("sven@rigging.nl"), kind: "deadline.certificate" });
    expect(asked).toHaveLength(0);
    expect(out).toHaveLength(1);
    expect(out[0]!.text).not.toContain("Kies welke mails");
  });

  it("het adres van de voorkeuren is gelijk aan het register", () => {
    expect(routes.settingsNotifications.path).toBe(SETTINGS_PATH);
  });
});
