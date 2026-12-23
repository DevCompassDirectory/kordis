import { describe, expect, it } from "vitest";
import type { Db } from "../db.ts";
import { brevoSender, isDeletedAddress, loggedSender, type Mail, type SendMail } from "./send.ts";

const PROFILE = "11111111-1111-4111-8111-111111111111";

/** A mail_log that keeps its rows. */
function fakeLog(): { db: Pick<Db, "insert">; rows: Array<Record<string, unknown>> } {
  const rows: Array<Record<string, unknown>> = [];
  const db: Pick<Db, "insert"> = {
    insert: async <T>(_table: string, row: Record<string, unknown>) => {
      rows.push(row);
      return undefined as T;
    },
  };
  return { db, rows };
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
