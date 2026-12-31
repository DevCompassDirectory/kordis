import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../../src/core/routing/paths.ts";
import { type CrewMailRow, type CrewRequestMailRow, bundleSignedOff, crewMail, crewPaths, crewRequestMail, crewUrl } from "./crewMails.ts";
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

const REQUEST = "00000000-0000-4000-8000-000000000004";
const PROJECT = "00000000-0000-4000-8000-000000000005";
const opbouw = { name: "Opbouw", day: "2027-01-05", start: "10:00", end: "19:00", nextDay: false };
const toSupplier: CrewRequestMailRow = {
  notification_id: "00000000-0000-4000-8000-000000000006",
  kind: "crew_request_received",
  to_email: "qo@crew-c.nl",
  audience: "supplier",
  group: "crew",
  org_name: "A Licht",
  actor_name: "Petra de Vries",
  person_name: null,
  project_id: PROJECT,
  project_name: "Crew P13",
  crew_request_id: REQUEST,
  first_day: "2027-01-05",
  last_day: "2027-01-07",
  shifts: [opbouw],
};
const toCompany: CrewRequestMailRow = { ...toSupplier, audience: "hiring", group: "planning", org_name: "Crew C", to_email: "p@a-licht.nl", actor_name: null };
const toStaff: CrewRequestMailRow = { ...toSupplier, audience: "staff", group: "planning", org_name: "Crew C", to_email: "qe1@crew-c.nl", actor_name: null, crew_request_id: null };

describe("the mails of a crew request", () => {
  it("keeps the paths equal to the register (J12, J2, G1)", () => {
    expect(routes.crewRequest.path).toBe(`${crewPaths.request}:id`);
    expect(routes.projectTeam.path).toBe(`${crewPaths.projects}:id${crewPaths.team}`);
    expect(routes.agenda.path).toBe(crewPaths.agenda);
  });

  it("nieuwe aanvraag: who sent it, from and to, to the request, in the group Crew leveren", () => {
    const mail = crewRequestMail(ORIGIN, toSupplier);
    expect(mail?.kind).toBe("crew.requestNew");
    expect(mail?.group).toBe("crew");
    expect(mail?.subject).toBe("Nieuwe aanvraag van A Licht voor Crew P13");
    expect(mail?.text).toContain("Petra de Vries van A Licht vraagt crew aan voor Crew P13, van 5 januari 2027 tot en met 7 januari 2027.");
    expect(mail?.text).toContain(`Aanvraag bekijken: ${ORIGIN}/aanvragen/${REQUEST}`);
    expect(mail?.subjectId).toBe(toSupplier.notification_id);
    expect(crewRequestMail(ORIGIN, { ...toSupplier, actor_name: null })).toBeNull();
  });

  it("plekken erbij: with the question to share names only when the company asked it (0133)", () => {
    const more = { ...toSupplier, kind: "crew_request_more" };
    const ask = "A Licht vraagt of je de namen van je crew wilt delen.";
    expect(crewRequestMail(ORIGIN, more)?.kind).toBe("crew.requestMore");
    expect(crewRequestMail(ORIGIN, more)?.text).not.toContain(ask);
    expect(crewRequestMail(ORIGIN, { ...more, ask_names: true })?.text).toContain(ask);
  });

  it("een gewijzigde shift: Was and Wordt under the text; without old times only the shift", () => {
    const changed = { ...toSupplier, kind: "crew_request_shift_changed", shifts: [{ ...opbouw, wasStart: "08:00", wasEnd: "17:00", wasNextDay: false }] };
    const mail = crewRequestMail(ORIGIN, changed);
    expect(mail?.kind).toBe("crew.shiftChanged");
    expect(mail?.subject).toBe("A Licht heeft een shift gewijzigd op Crew P13");
    expect(mail?.text).toContain("De tijden van Opbouw op 5 januari zijn gewijzigd.");
    expect(mail?.text).toContain("Was: Opbouw, 08:00 tot 17:00\nWordt: Opbouw, 10:00 tot 19:00");
    expect(mail?.text).toContain(`Bekijk wijziging: ${ORIGIN}/aanvragen/${REQUEST}`);
    const bare = crewRequestMail(ORIGIN, { ...toSupplier, kind: "crew_request_shift_changed" });
    expect(bare?.text).toContain("5 januari 2027: Opbouw, 10:00 tot 19:00");
    expect(bare?.text).not.toContain("Was:");
    expect(crewRequestMail(ORIGIN, { ...toSupplier, kind: "crew_request_shift_changed", shifts: [] })).toBeNull();
  });

  it("a slot or the request withdrawn, and a crewlid who signed off, to the supplier", () => {
    expect(crewRequestMail(ORIGIN, { ...toSupplier, kind: "crew_request_slot_cancelled" })?.subject).toBe("A Licht heeft een plek op Crew P13 ingetrokken");
    expect(crewRequestMail(ORIGIN, { ...toSupplier, kind: "crew_request_cancelled" })?.kind).toBe("crew.requestCancelled");
    const off = crewRequestMail(ORIGIN, { ...toSupplier, kind: "shift_signed_off", person_name: "Quinten Ooms" });
    expect(off?.subject).toBe("Quinten Ooms heeft zich afgemeld voor Opbouw op 5 januari bij Crew P13");
    expect(off?.text).toContain(`Vervanger kiezen: ${ORIGIN}/aanvragen/${REQUEST}`);
    expect(crewRequestMail(ORIGIN, { ...toSupplier, kind: "shift_signed_off" })).toBeNull();
  });

  it("een zzp'er wijst zijn klus of nieuwe tijden af: naar de aanvraag, met zijn naam en het bedrijf, in Crew leveren", () => {
    const declined = crewRequestMail(ORIGIN, { ...toSupplier, kind: "job_declined", person_name: "Zoe Zand", shifts: [] });
    expect(declined?.kind).toBe("crew.jobDeclined");
    expect(declined?.group).toBe("crew");
    expect(declined?.subject).toBe("Zoe Zand heeft de klus op Crew P13 afgewezen");
    expect(declined?.text).toContain("De plek in de aanvraag van A Licht is weer open voor iemand anders.");
    expect(declined?.text).toContain(`Iemand anders kiezen: ${ORIGIN}/aanvragen/${REQUEST}`);
    const times = crewRequestMail(ORIGIN, { ...toSupplier, kind: "shift_times_declined", person_name: "Zoe Zand" });
    expect(times?.kind).toBe("crew.timesDeclined");
    expect(times?.subject).toBe("Zoe Zand kan niet op de nieuwe tijden van Opbouw op 5 januari bij Crew P13");
    expect(times?.text).toContain("5 januari 2027: Opbouw, 10:00 tot 19:00");
    expect(times?.text).toContain("de plek in de aanvraag van A Licht is weer open");
    expect(times?.text).toContain(`Iemand anders kiezen: ${ORIGIN}/aanvragen/${REQUEST}`);
    expect(times?.text).not.toContain("Inhuur");
    expect(crewRequestMail(ORIGIN, { ...toSupplier, kind: "shift_times_declined", person_name: "Zoe Zand", shifts: [] })).toBeNull();
    expect(crewRequestMail(ORIGIN, { ...toCompany, kind: "job_declined", person_name: "Zoe Zand" })).toBeNull();
  });

  it("afgemeld voor 3 shifts in een keer: een mail per adres met de shifts op volgorde, de andere meldingen gaan mee", () => {
    const off = (n: number, day: string, to = "qo@crew-c.nl") => ({
      ...toSupplier,
      notification_id: `00000000-0000-4000-8000-00000000010${n}`,
      kind: "shift_signed_off",
      to_email: to,
      person_name: "Quinten Ooms",
      shifts: [{ ...opbouw, day }],
    });
    const rows = bundleSignedOff([off(1, "2027-01-07"), off(2, "2027-01-05"), off(3, "2027-01-06"), off(4, "2027-01-05", "qp@crew-c.nl"), toSupplier]);
    expect(rows).toHaveLength(3);
    expect(rows[0]!.bundled_ids).toEqual([off(2, "").notification_id, off(3, "").notification_id]);
    expect(rows[0]!.shifts!.map((l) => l.day)).toEqual(["2027-01-05", "2027-01-06", "2027-01-07"]);
    const mail = crewRequestMail(ORIGIN, rows[0]!);
    expect(mail?.kind).toBe("crew.signedOffMany");
    expect(mail?.subject).toBe("Quinten Ooms heeft zich afgemeld voor 3 shifts bij Crew P13");
    expect(mail?.text).toContain("5 januari 2027: Opbouw, 10:00 tot 19:00");
    expect(mail?.text).toContain("7 januari 2027: Opbouw, 10:00 tot 19:00");
    expect(crewRequestMail(ORIGIN, rows[1]!)?.kind).toBe("crew.signedOff");
    expect(rows[2]).toBe(toSupplier);
  });

  it("to the company: the supplier as {supplier}, to Inhuur, in the group Planning, never a name of a crewlid", () => {
    const team = `${ORIGIN}/projecten/${PROJECT}/team`;
    const cases: Array<[string, string, string]> = [
      ["crew_request_names", "crew.names", "Crew C heeft namen gegeven voor Crew P13"],
      ["crew_request_new_name", "crew.names", "Crew C heeft namen gegeven voor Crew P13"],
      ["crew_request_unfilled", "crew.notSupplied", "Crew C kan niet alle plekken op Crew P13 leveren"],
      ["crew_request_declined", "crew.requestDeclined", "Crew C heeft je aanvraag voor Crew P13 afgewezen"],
      ["shift_signed_off_crew", "shift.signedOffCrew", "Iemand van Crew C heeft zich afgemeld op Crew P13"],
    ];
    for (const [kind, key, subject] of cases) {
      const mail = crewRequestMail(ORIGIN, { ...toCompany, kind, person_name: "Quinten Ooms" });
      expect(mail?.kind).toBe(key);
      expect(mail?.group).toBe("planning");
      expect(mail?.subject).toBe(subject);
      expect(mail?.text).toContain(`: ${team}`);
      expect(`${mail!.subject} ${mail!.text}`).not.toContain("Quinten");
      expect(mail!.text).not.toContain("Opbouw");
    }
  });

  it("to a crewlid in service: the supplier as the business, to his agenda, with his shifts", () => {
    const planned = crewRequestMail(ORIGIN, { ...toStaff, kind: "shift_planned", shifts: [opbouw, { ...opbouw, name: "Show", day: "2027-01-06", start: "18:00", end: "02:00", nextDay: true }] });
    expect(planned?.kind).toBe("shift.planned");
    expect(planned?.group).toBe("planning");
    expect(planned?.text).toContain("Crew C heeft je ingepland op Crew P13.");
    expect(planned?.text).toContain("5 januari 2027: Opbouw, 10:00 tot 19:00\n6 januari 2027: Show, 18:00 tot 02:00 de volgende dag");
    expect(planned?.text).toContain(`Naar je agenda: ${ORIGIN}/agenda`);
    expect(crewRequestMail(ORIGIN, { ...toStaff, kind: "shift_changed" })?.kind).toBe("shift.changedStaff");
    const removed = crewRequestMail(ORIGIN, { ...toStaff, kind: "shift_removed" });
    expect(removed?.text).toContain("Crew C heeft Opbouw op 5 januari weggehaald.");
    expect(crewRequestMail(ORIGIN, { ...toStaff, kind: "shift_removed", shifts: [] })).toBeNull();
  });

  it("no mail for a kind on the wrong side, a kind it does not know, or without an address or a business", () => {
    expect(crewRequestMail(ORIGIN, { ...toCompany, kind: "crew_request_received", actor_name: "Petra de Vries" })).toBeNull();
    expect(crewRequestMail(ORIGIN, { ...toSupplier, kind: "crew_request_names" })).toBeNull();
    expect(crewRequestMail(ORIGIN, { ...toSupplier, kind: "shift_planned" })).toBeNull();
    expect(crewRequestMail(ORIGIN, { ...toSupplier, kind: "job_declined" })).toBeNull();
    expect(crewRequestMail(ORIGIN, { ...toSupplier, org_name: null })).toBeNull();
    expect(crewRequestMail(ORIGIN, { ...toSupplier, crew_request_id: null })).toBeNull();
  });

  it("never carries an amount, a price or a surcharge", () => {
    const rows: CrewRequestMailRow[] = [
      ...["crew_request_received", "crew_request_shift_changed", "crew_request_slot_cancelled", "crew_request_cancelled", "shift_signed_off"]
        .map((kind) => ({ ...toSupplier, kind, person_name: "Quinten Ooms" })),
      ...["crew_request_names", "crew_request_unfilled", "crew_request_declined", "shift_signed_off_crew"].map((kind) => ({ ...toCompany, kind })),
      ...["shift_planned", "shift_changed", "shift_removed"].map((kind) => ({ ...toStaff, kind })),
    ];
    for (const row of rows) {
      const mail = crewRequestMail(ORIGIN, row);
      expect(mail).not.toBeNull();
      expect(`${mail!.subject} ${mail!.text} ${mail!.html}`).not.toMatch(/€|euro|tarief|toeslag|prijs|\d+,\d{2}/i);
    }
  });
});
