import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../../src/core/routing/paths.ts";
import { type CrewMailRow, crewMail, crewPaths, crewUrl } from "./crewMails.ts";
import { type Mail, loggedSender } from "./send.ts";

const ORIGIN = "https://kordis.nl";
const AGREEMENT = "00000000-0000-4000-8000-000000000002";

const base: CrewMailRow = {
  notification_id: "00000000-0000-4000-8000-000000000001",
  kind: "supplier_added",
  to_email: "qo@crew-c.nl",
  audience: "supplier",
  group: "crew",
  org_name: "Bedrijf A bv",
  actor_name: "Petra de Vries",
  date: null,
  supplier_connection_id: "00000000-0000-4000-8000-000000000003",
  agreement_id: null,
};
const hiring: CrewMailRow = { ...base, audience: "hiring", group: "planning", org_name: "Crew C", to_email: "p@bedrijf-a.nl" };

describe("the mails of a crew supplier and its agreement", () => {
  it("keeps the path equal to the register (J10)", () => {
    expect(routes.networkSuppliers.path).toBe(crewPaths.agreements);
  });

  it("opens Mijn opdrachtgevers for the supplier, Mijn leveranciers for the company, with the agreement", () => {
    expect(crewUrl(ORIGIN, "supplier", null)).toBe(`${ORIGIN}/netwerk/afspraken?tab=opdrachtgevers`);
    expect(crewUrl(ORIGIN, "hiring", null)).toBe(`${ORIGIN}/netwerk/afspraken`);
    expect(crewUrl(ORIGIN, "supplier", AGREEMENT)).toBe(`${ORIGIN}/netwerk/afspraken?tab=opdrachtgevers&afspraak=${AGREEMENT}`);
    expect(crewUrl(ORIGIN, "hiring", AGREEMENT)).toBe(`${ORIGIN}/netwerk/afspraken?afspraak=${AGREEMENT}`);
  });

  it("toegevoegd: who added you, to Mijn opdrachtgevers, in the group Crew leveren", () => {
    const mail = crewMail(ORIGIN, base);
    expect(mail?.kind).toBe("crew.supplierAdded");
    expect(mail?.group).toBe("crew");
    expect(mail?.subject).toBe("Bedrijf A bv heeft je toegevoegd als crew-leverancier");
    expect(mail?.text).toContain("Petra de Vries van Bedrijf A bv wil crew bij je aanvragen.");
    expect(mail?.text).toContain(`${ORIGIN}/netwerk/afspraken?tab=opdrachtgevers`);
    expect(mail?.subjectId).toBe(base.notification_id);
  });

  it("geaccepteerd: to the company, in the group Planning", () => {
    const mail = crewMail(ORIGIN, { ...hiring, kind: "supplier_accepted", actor_name: "Quinten Ooms" });
    expect(mail?.kind).toBe("crew.supplierAccepted");
    expect(mail?.group).toBe("planning");
    expect(mail?.subject).toBe("Crew C is nu je crew-leverancier");
    expect(mail?.text).toContain(`${ORIGIN}/netwerk/afspraken`);
    expect(mail?.text).not.toContain("tab=opdrachtgevers");
  });

  it("a proposal and a counter open the agreement", () => {
    const proposed = crewMail(ORIGIN, { ...base, kind: "supplier_proposed", agreement_id: AGREEMENT });
    expect(proposed?.kind).toBe("crew.agreementProposed");
    expect(proposed?.text).toContain(`afspraak=${AGREEMENT}`);
    const counter = crewMail(ORIGIN, { ...hiring, kind: "supplier_countered", actor_name: null, agreement_id: AGREEMENT });
    expect(counter?.kind).toBe("crew.agreementCounter");
    expect(counter?.subject).toBe("Crew C doet een tegenvoorstel voor jullie afspraak");
  });

  it("bevestigd has the first day, loopt af the last day", () => {
    const confirmed = crewMail(ORIGIN, { ...base, kind: "supplier_confirmed", agreement_id: AGREEMENT, date: "2026-12-25" });
    expect(confirmed?.kind).toBe("crew.agreementConfirmed");
    expect(confirmed?.text).toContain("De afspraak geldt vanaf 25 december 2026.");
    const ending = crewMail(ORIGIN, { ...hiring, kind: "supplier_ending", agreement_id: AGREEMENT, actor_name: null, date: "2027-01-24" });
    expect(ending?.subject).toBe("Jullie afspraak met Crew C loopt af op 24 januari 2027");
    expect(ending?.text).not.toContain("Deze mail krijg je altijd");
  });

  it("no mail for a kind it does not know, nor without the name or the date it needs", () => {
    expect(crewMail(ORIGIN, { ...base, kind: "crew_request_new" })).toBeNull();
    expect(crewMail(ORIGIN, { ...base, kind: "shift_changed" })).toBeNull();
    expect(crewMail(ORIGIN, { ...base, actor_name: null })).toBeNull();
    expect(crewMail(ORIGIN, { ...base, kind: "supplier_confirmed", date: null })).toBeNull();
    expect(crewMail(ORIGIN, { ...base, org_name: null })).toBeNull();
  });

  it("never carries an amount, a price or a surcharge", () => {
    for (const kind of ["supplier_added", "supplier_accepted", "supplier_proposed", "supplier_countered", "supplier_confirmed", "supplier_ending"]) {
      const mail = crewMail(ORIGIN, { ...base, kind, date: "2027-01-24", agreement_id: AGREEMENT });
      expect(mail).not.toBeNull();
      expect(`${mail!.subject} ${mail!.text} ${mail!.html}`).not.toMatch(/€|euro|tarief|toeslag|prijs|\d+,\d{2}/i);
    }
  });

  it("the sender asks the preference of the side that gets it, and adds the link", async () => {
    const asked: unknown[] = [];
    const out: Mail[] = [];
    const db = {
      insert: async <T>() => undefined as T,
      rpc: async <T>(name: string, args: Record<string, unknown>) => {
        asked.push({ name, ...args });
        return true as T;
      },
    };
    const send = loggedSender(async (mail) => (out.push(mail), { sent: true }), db, { settingsUrl: "https://k.example/instellingen/meldingen" });
    await send(crewMail(ORIGIN, base)!);
    await send(crewMail(ORIGIN, { ...hiring, kind: "supplier_accepted" })!);
    expect(asked).toEqual([
      { name: "mail_wanted", p_email: "qo@crew-c.nl", p_group: "crew" },
      { name: "mail_wanted", p_email: "p@bedrijf-a.nl", p_group: "planning" },
    ]);
    expect(out[0]!.text).toContain("Kies welke mails je krijgt");
  });
});
