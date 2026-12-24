import { describe, expect, it } from "vitest";
import type { Db } from "../db.ts";
import { brevoSender, isDeletedAddress, isTestAddress, loggedSender, type Mail, type SendMail } from "./send.ts";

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
