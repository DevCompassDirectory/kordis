import { describe, expect, it } from "vitest";
import { orgRoles } from "~/core/status/enums";
import { hasPermission, type PermissionKey, permissions } from "./permissions";

// The table of paginas/E00 chapter 1, row by row.
// Columns: owner, planner, project lead ("own" = only on their own projects).
// An employee, and crew, may none of these.
type Lead = "yes" | "own" | "no";
const e00: Array<[string, PermissionKey[], boolean, boolean, Lead]> = [
  ["Project aanmaken", ["project.create"], true, true, "yes"],
  ["Project bewerken, archiveren", ["project.manage"], true, true, "own"],
  ["Projectleiders toewijzen", ["project.assign_lead"], true, true, "no"],
  ["Rollen maken en de elf vragen", ["role.manage"], true, true, "own"],
  ["Persoon inhuren, klus annuleren", ["booking.create", "booking.cancel"], true, true, "own"],
  ["Afronden per persoon, de uitkomst zien", ["dossier.complete", "dossier.view"], true, true, "own"],
  ["Dossier vastleggen of intrekken", ["dossier.lock"], true, true, "no"],
  ["Besluit bij Twijfel vastleggen", ["dossier.decide"], true, true, "no"],
  ["Opdrachtbevestiging intrekken", ["agreement.withdraw"], true, true, "no"],
  ["De bundel exporteren", ["dossier.export"], true, true, "no"],
  ["Prijzen en afspraken van een klus zien", ["terms.view"], true, true, "own"],
  ["Paspoort en intake zien", ["passport.view"], true, true, "own"],
  ["Netwerk zien", ["network.view"], true, true, "own"],
  ["Uitnodigen voor het netwerk, vaste afspraken maken", ["network.manage"], true, true, "no"],
  ["Vaste afspraken lezen", ["standing_agreement.read"], true, true, "no"],
  ["Afspraken met crew-leveranciers (J10)", ["crew_agreement.manage"], true, true, "no"],
  ["Crew leveren: aanvragen beantwoorden, crew beheren (J11 tot J14)", ["crew.supply", "crew_request.manage"], true, true, "no"],
  ["Het Planbord (J5)", ["planning.board"], true, true, "no"],
  ["Uitvraag maken, versturen, toewijzen", ["inquiry.manage"], true, true, "no"],
  ["Eigen personeel zien (J6)", ["staff.view"], true, true, "no"],
  ["Een medewerker de rollen van het bedrijf geven (J6)", ["staff.roles"], true, true, "no"],
  ["Het interne uurtarief van een medewerker (J6)", ["staff.rate"], true, false, "no"],
  ["Document voor iedereen laten tekenen", ["document.request_all"], true, true, "own"],
  ["Historie van een project zien", ["project.history"], true, true, "no"],
  ["De kosten van een project zien (E4.7)", ["project.costs"], true, true, "no"],
  ["Team, onderneming, modules en abonnement", ["team.manage", "org.edit", "billing.manage"], true, false, "no"],
  // Not a row in E00: reading the details of the company (KORDIS-COMPONENTS 6.6).
  ["De gegevens van de onderneming lezen", ["org.read"], true, true, "no"],
];

describe("permissions", () => {
  it("covers every key in the table", () => {
    const covered = new Set(e00.flatMap(([, keys]) => keys));
    expect([...covered].sort()).toEqual(Object.keys(permissions).sort());
  });

  describe.each(e00)("%s", (_, keys, owner, planner, lead) => {
    it.each(keys)("%s", (key) => {
      expect(hasPermission("owner", key)).toBe(owner);
      expect(hasPermission("planner", key)).toBe(planner);
      expect(hasPermission("project_lead", key, { isProjectLead: false })).toBe(lead === "yes");
      expect(hasPermission("project_lead", key, { isProjectLead: true })).toBe(lead !== "no");
      expect(hasPermission("employee", key, { isProjectLead: true })).toBe(false);
      expect(hasPermission("crew", key, { isProjectLead: true })).toBe(false);
    });
  });

  it("knows every role of the database", () => {
    for (const role of orgRoles) expect(typeof hasPermission(role, "project.create")).toBe("boolean");
  });
});
