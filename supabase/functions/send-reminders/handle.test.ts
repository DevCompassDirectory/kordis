import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { type Reminder, reminderMail, reminderPaths } from "../_shared/mail/reminderMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { type Deps, handle } from "./handle.ts";

const SECRET = "geheim-van-de-cron-0123456789";
const ORIGIN = "https://kordis.example";
const BOOKING = "11111111-1111-4111-8111-111111111111";
const PROJECT = "22222222-2222-4222-8222-222222222222";
const INQUIRY = "33333333-3333-4333-8333-333333333333";

const certificate: Reminder = {
  id: "n1",
  kind: "deadline_certificate",
  email: "sven@rigging.nl",
  name: "Sven Bakker",
  ok: true,
  vars: { certificate: "BHV", date: "2027-03-08" },
  target: { side: "worker" } as Reminder["target"],
};
const other: Reminder = {
  id: "n2",
  kind: "deadline_certificate_other",
  email: "pim@licht.nl",
  name: "Pim",
  ok: true,
  vars: { certificate: "BHV", date: "2027-03-08", name: "Sven Bakker", projectName: "Zomerfestival" },
  target: { bookingId: BOOKING, projectId: PROJECT },
};

function setup(options: { reminders?: Reminder[]; failRun?: boolean; failSend?: string } = {}) {
  const mails: Mail[] = [];
  const emailed: string[] = [];
  const logs: string[] = [];
  const deps: Deps = {
    secret: SECRET,
    origin: ORIGIN,
    run: async () => {
      if (options.failRun) throw new Error("rpc: 500");
      return options.reminders ?? [certificate, other];
    },
    emailed: async (id) => void emailed.push(id),
    send: async (mail) => {
      if (options.failSend && mail.to === options.failSend) return { sent: false, error: "mail service 500" };
      mails.push(mail);
      return { sent: true };
    },
    log: (message) => void logs.push(message),
  };
  return { deps, mails, emailed, logs };
}

const post = (authorization?: string) =>
  new Request("https://fn.example/send-reminders", { method: "POST", headers: authorization ? { authorization } : {} });

describe("send-reminders", () => {
  it("zonder het geheim: not_found, en er gebeurt niets", async () => {
    const { deps, mails } = setup();
    for (const request of [post(), post("Bearer fout"), new Request("https://fn.example/send-reminders")]) {
      const response = await handle(request, deps);
      expect(response.status).toBe(404);
    }
    expect(mails).toHaveLength(0);
  });

  it("verstuurt per herinnering een mail en noteert dat hij ging", async () => {
    const { deps, mails, emailed } = setup();
    const response = await handle(post(`Bearer ${SECRET}`), deps);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, data: { made: 2, mailed: 2, failed: 0 } });
    expect(mails.map((mail) => mail.kind)).toEqual(["deadline.certificate", "deadline.certificateOther"]);
    expect(emailed).toEqual(["n1", "n2"]);
  });

  it("een tweede run op dezelfde dag geeft niets, dus er gaat niets twee keer", async () => {
    const { deps, mails } = setup({ reminders: [] });
    const response = await handle(post(`Bearer ${SECRET}`), deps);
    expect(await response.json()).toEqual({ ok: true, data: { made: 0, mailed: 0, failed: 0 } });
    expect(mails).toHaveLength(0);
  });

  it("een mail die mislukt houdt de rest niet tegen en zet emailed_at niet", async () => {
    const { deps, mails, emailed, logs } = setup({ failSend: "sven@rigging.nl" });
    const response = await handle(post(`Bearer ${SECRET}`), deps);
    expect(await response.json()).toEqual({ ok: true, data: { made: 2, mailed: 1, failed: 1 } });
    expect(mails.map((mail) => mail.to)).toEqual(["pim@licht.nl"]);
    expect(emailed).toEqual(["n2"]);
    expect(logs.join(" ")).not.toContain("@");
  });

  it("laat een voorgedragen vervanger vervallen als zijn shifts begonnen zijn, zonder mail (R.2, 0109)", async () => {
    const { deps, mails } = setup({ reminders: [] });
    let lapsed = 0;
    deps.lapseReplacements = async () => ((lapsed += 1), 2);
    expect((await handle(post(`Bearer ${SECRET}`), deps)).status).toBe(200);
    expect(lapsed).toBe(1);
    expect(mails).toHaveLength(0);
  });

  it("lukt de database niet, dan unavailable", async () => {
    const { deps } = setup({ failRun: true });
    expect((await handle(post(`Bearer ${SECRET}`), deps)).status).toBe(503);
  });

  it("geen mail zonder adres, of als hij er niet meer bij mag", async () => {
    const { deps, mails } = setup({ reminders: [{ ...certificate, email: null }, { ...other, ok: false }] });
    const response = await handle(post(`Bearer ${SECRET}`), deps);
    expect(await response.json()).toEqual({ ok: true, data: { made: 2, mailed: 0, failed: 0 } });
    expect(mails).toHaveLength(0);
  });
});

describe("de mails van de herinneringen", () => {
  it("zeggen wat verloopt en wanneer, met de knop naar de juiste plek, en dat ze altijd komen", () => {
    const mine = reminderMail(ORIGIN, certificate)!;
    expect(mine.subject).toBe("BHV verloopt op 8 maart 2027");
    expect(mine.text).toContain(`${ORIGIN}/paspoort`);
    expect(mine.text).toContain("Deze mail krijg je altijd");
    const theirs = reminderMail(ORIGIN, other)!;
    expect(theirs.subject).toBe("Een certificaat van Sven Bakker verloopt op 8 maart 2027");
    expect(theirs.text).toContain(`${ORIGIN}/projecten/${PROJECT}/dossiers`);
  });

  it("buitenland, de intake, een uitvraag en reageren op een klus", () => {
    const abroad = reminderMail(ORIGIN, {
      ...certificate,
      kind: "deadline_abroad",
      vars: { item: "A1-verklaring", countryCode: "DE", date: "2027-04-01", projectName: "Messe" },
      target: { bookingId: BOOKING },
    })!;
    expect(abroad.subject).toBe("A1-verklaring voor Duitsland: indienen voor 1 april 2027");
    expect(abroad.text).toContain(`${ORIGIN}/klussen/${BOOKING}`);
    const abroadOther = reminderMail(ORIGIN, {
      ...other,
      kind: "deadline_abroad_other",
      vars: { item: "A1-verklaring", name: "Sven", date: "2027-04-01", projectName: "Messe" },
    })!;
    expect(abroadOther.text).toContain(`${ORIGIN}/projecten/${PROJECT}/dossiers#buitenland`);
    expect(reminderMail(ORIGIN, { ...certificate, kind: "deadline_intake", vars: { date: "2027-05-01" } })!.text).toContain(
      `${ORIGIN}/paspoort/intake`,
    );
    const inquiry = reminderMail(ORIGIN, {
      ...other,
      kind: "deadline_inquiry",
      vars: { inquiryName: "Zomer", date: "2027-05-01" },
      target: { inquiryId: INQUIRY },
    })!;
    expect(inquiry.subject).toBe("De termijn van Zomer loopt af op 1 mei 2027");
    expect(inquiry.text).toContain(`${ORIGIN}/uitvragen/${INQUIRY}`);
    const response = reminderMail(ORIGIN, {
      ...certificate,
      kind: "deadline_response",
      vars: { orgName: "Licht BV", projectName: "Messe", date: "2027-05-01" },
      target: { bookingId: BOOKING },
    })!;
    expect(response.subject).toBe("Herinnering: Licht BV wacht op je antwoord voor Messe");
    expect(response.text).toContain("1 mei 2027");
  });

  it("twee dagen voor de eerste shift: naar de dossiers van het project (O.53b)", () => {
    const open = reminderMail(ORIGIN, { ...other, kind: "deadline_dossier_open", vars: { projectName: "Zomerfestival" }, target: { projectId: PROJECT } })!;
    expect(open.subject).toBe("Zomerfestival begint over twee dagen");
    expect(open.text).toContain(`${ORIGIN}/projecten/${PROJECT}/dossiers`);
    expect(reminderMail(ORIGIN, { ...other, kind: "deadline_dossier_open", target: {} })).toBeNull();
  });

  it("een soort die we niet kennen geeft geen mail", () => {
    expect(reminderMail(ORIGIN, { ...certificate, kind: "job_message" })).toBeNull();
  });

  it("bevat geen prijs en geen uitkomst", () => {
    const all = [certificate, other].map((reminder) => JSON.stringify(reminderMail(ORIGIN, reminder))).join(" ");
    expect(all).not.toMatch(/€|tarief|uitkomst|zelfstandig|dienstbetrekking/i);
  });

  it("de adressen zijn gelijk aan het register", () => {
    expect(routes.passport.path).toBe(reminderPaths.passport);
    expect(routes.intake.path).toBe(reminderPaths.intake);
    expect(routes.job.path).toBe(`${reminderPaths.myJob}:id`);
    expect(routes.projectDossiers.path).toBe(`${reminderPaths.project}:id${reminderPaths.dossiers}`);
    expect(routes.inquiry.path).toBe(`${reminderPaths.inquiry}:id`);
  });

  it("meldt eerst de gewijzigde shifts die begonnen zonder antwoord", async () => {
    const { deps } = setup({ reminders: [] });
    const order: string[] = [];
    deps.shiftsWithoutAnswer = async () => {
      order.push("noAnswer");
      return ["n8"];
    };
    deps.pendingPlanning = async () => {
      order.push("pending");
      return [];
    };
    deps.planningRows = async () => [];
    await handle(post(`Bearer ${SECRET}`), deps);
    expect(order).toEqual(["noAnswer", "pending"]);
  });

  it("mailt ook de open shifts van een medewerker, en noteert dat ze gingen", async () => {
    const { deps, mails, emailed } = setup({ reminders: [] });
    deps.pendingPlanning = async () => ["n9"];
    deps.planningRows = async () => [{
      notification_id: "n9", kind: "staff_slots_opened", to_email: "p@licht.nl", audience: "staff",
      project_id: "p1", project_name: "Zomerfestival", org_name: "A Licht", booking_id: null, shift_name: "",
      shift_day: "", start_time: "", end_time: "", next_day: false, was_start: null, was_end: null, was_next_day: null,
      person_name: "Eva de Vries", shifts: [],
    }];
    expect(await (await handle(post(`Bearer ${SECRET}`), deps)).json()).toEqual({ ok: true, data: { made: 0, mailed: 1, failed: 0 } });
    expect(mails[0]!.kind).toBe("staff.slotsOpened");
    expect(emailed).toEqual(["n9"]);
  });

  it("maakt eerst de herinneringen van een afspraak met een crew-leverancier, en mailt ze dan aan beide kanten", async () => {
    const { deps, mails, emailed } = setup({ reminders: [] });
    const order: string[] = [];
    const ending = (id: string, to: string, audience: "hiring" | "supplier") => ({
      notification_id: id, kind: "supplier_ending", to_email: to, audience, group: audience === "hiring" ? "planning" as const : "crew" as const,
      org_name: audience === "hiring" ? "Crew C" : "Bedrijf A", actor_name: null, date: "2027-01-24",
      supplier_connection_id: "c1", agreement_id: "a1",
    });
    deps.crewAgreementsEnding = async () => {
      order.push("ending");
      return ["c8", "c9"];
    };
    deps.pendingCrew = async () => {
      order.push("pending");
      return ["c8", "c9"];
    };
    deps.crewRows = async (ids) => {
      order.push(`rows:${ids.join(",")}`);
      return [ending("c8", "p@bedrijf-a.nl", "hiring"), ending("c9", "q@crew-c.nl", "supplier")];
    };
    expect(await (await handle(post(`Bearer ${SECRET}`), deps)).json()).toEqual({ ok: true, data: { made: 0, mailed: 2, failed: 0 } });
    expect(order).toEqual(["ending", "pending", "rows:c8,c9"]);
    expect(mails.map((m) => [m.kind, m.group])).toEqual([["crew.agreementEnding", "planning"], ["crew.agreementEnding", "crew"]]);
    expect(mails[0]!.subject).toBe("Jullie afspraak met Crew C loopt af op 24 januari 2027");
    expect(mails[0]!.text).toContain(`${ORIGIN}/netwerk/afspraken?afspraak=a1`);
    expect(mails[1]!.text).toContain(`${ORIGIN}/netwerk/afspraken?tab=opdrachtgevers&afspraak=a1`);
    expect(mails[0]!.text).not.toContain("Deze mail krijg je altijd");
    expect(mails[0]!.text).not.toMatch(/€|euro|tarief/i);
    expect(emailed).toEqual(["c8", "c9"]);
  });

  it("een afspraak die niet lukt houdt de rest niet tegen", async () => {
    const { deps } = setup({ reminders: [] });
    deps.crewAgreementsEnding = async () => {
      throw new Error("rpc 500");
    };
    deps.pendingCrew = async () => [];
    deps.crewRows = async () => [];
    expect((await handle(post(`Bearer ${SECRET}`), deps)).status).toBe(200);
  });

  it("vraagt Hoe ging het? per kant, en bundelt meer klussen voor een persoon tot een mail", async () => {
    const { deps, mails, emailed } = setup({ reminders: [] });
    const ask = (id: string, profile: string, to: string, booking: string, name: string) => ({
      notification_id: id, kind: "review_ask" as const, profile_id: profile, to_email: to, booking_id: booking,
      name, project_name: "Zomerfestival", until: "2027-01-09", bundle_ids: [id],
    });
    let runs = 0;
    deps.reviewAsks = async () => (runs++ === 0 ? ["r1", "r2", "r3"] : []);
    deps.reviewRows = async (ids) =>
      [
        ask("r1", "z-1", "sven@rigging.nl", BOOKING, "Podium BV"),
        ask("r2", "p-1", "petra@podium.nl", BOOKING, "Sven Bakker"),
        ask("r3", "p-1", "petra@podium.nl", PROJECT, "Eva de Vries"),
      ].filter((row) => ids.includes(row.notification_id));
    expect(await (await handle(post(`Bearer ${SECRET}`), deps)).json()).toEqual({ ok: true, data: { made: 0, mailed: 2, failed: 0 } });
    expect(mails.map((m) => [m.kind, m.to, m.group])).toEqual([
      ["review.ask", "sven@rigging.nl", "planning"],
      ["review.askMany", "petra@podium.nl", "planning"],
    ]);
    expect(mails[0]!.subject).toBe("Hoe ging het met Podium BV op Zomerfestival?");
    expect(mails[0]!.text).toContain("Invullen kan tot 9 januari 2027");
    expect(mails[0]!.text).toContain(`${ORIGIN}/terugblik/${BOOKING}`);
    expect(mails[1]!.subject).toBe("Terugblik: er zijn 2 klussen voorbij");
    expect(mails[1]!.text).toContain(`${ORIGIN}/terugblik\n`);
    for (const mail of mails) expect(`${mail.text} ${mail.html}`).not.toMatch(/€|tarief|uitkomst|dossier/i);
    expect(emailed).toEqual(["r1", "r2", "r3"]);

    // A second run the same day: the database asks each side once, so nothing new goes.
    mails.length = 0;
    expect(await (await handle(post(`Bearer ${SECRET}`), deps)).json()).toEqual({ ok: true, data: { made: 0, mailed: 0, failed: 0 } });
    expect(mails).toHaveLength(0);
  });

  it("een vraag die niet lukt houdt de rest niet tegen", async () => {
    const { deps, logs } = setup({ reminders: [] });
    deps.reviewAsks = async () => {
      throw new Error("rpc 500");
    };
    deps.reviewRows = async () => [];
    expect((await handle(post(`Bearer ${SECRET}`), deps)).status).toBe(200);
    expect(logs).toContain("send-reminders: queue_review_asks failed");
  });
});
