// The cards next to Opzet (O.47a, ARCHITECTUUR 3.184): the project and who leads it, with Wijzigen.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "~/core/i18n/projects";
import { renderUi } from "~/test/render";
import { ProjectFactsCard } from "~/modules/projects/components/ProjectFactsCard";
import { ProjectLeadCard } from "~/modules/projects/components/ProjectLeadCard";
import type { Project } from "~/modules/projects/projects";
import { RoleRow } from "~/modules/projects/components/RoleRow";

const base = {
  id: "p1",
  name: "Andre Rieu",
  startsOn: "2027-01-11",
  endsOn: "2027-01-18",
  locationName: "MECC",
  city: "Maastricht",
  countryCode: "NL",
  reference: "AR-27",
  clientName: null,
  archivedAt: null,
  leads: [{ firstName: "Henk", lastName: "Projectleider" }],
  contact: { name: "Henk", phone: "06 12345678", email: null, parking: null },
} as unknown as Project;

describe("the cards next to Opzet", () => {
  it("Project shows when and where, and leaves out what is not filled in", () => {
    renderUi(<ProjectFactsCard project={base} />);
    expect(screen.getByText("ma 11 tot ma 18 jan 2027")).toBeTruthy();
    expect(screen.getByText("MECC, Maastricht")).toBeTruthy();
    expect(screen.getByText("AR-27")).toBeTruthy();
    // No end client: the row is not there, not empty.
    expect(screen.queryByText("Eindklant")).toBeNull();
    expect(screen.getByRole("link", { name: "Wijzigen" }).getAttribute("href")).toBe("/projecten/p1/bewerken");
  });

  it("Wie er leidt shows the lead and the contact on location, and one person once", () => {
    const { unmount } = renderUi(<ProjectLeadCard project={base} />);
    expect(screen.getByText("Henk Projectleider")).toBeTruthy();
    expect(screen.getByText("Contact op locatie")).toBeTruthy();
    expect(screen.getByRole("link", { name: "06 12345678" }).getAttribute("href")).toBe("tel:0612345678");
    unmount();
    renderUi(<ProjectLeadCard project={{ ...base, contact: { name: "henk projectleider", phone: "06 12345678", email: null, parking: null } }} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Projectleider en contact op locatie")).toBeTruthy();
  });

  it("has no Wijzigen on an archived project", () => {
    const archived = { ...base, archivedAt: "2027-02-01T10:00:00Z" };
    renderUi(
      <>
        <ProjectFactsCard project={archived} />
        <ProjectLeadCard project={archived} />
      </>,
    );
    expect(screen.queryByRole("link", { name: "Wijzigen" })).toBeNull();
  });
});

describe("RoleRow, how many", () => {
  const role = {
    id: "r1",
    name: "Podiumbouwer",
    startsOn: "2027-01-11",
    endsOn: "2027-01-18",
    countryCode: "NL",
    headcount: 4,
    certificates: [],
  } as unknown as Parameters<typeof RoleRow>[0]["role"];

  it("shows how many per shift and its places in the shifts, or that it stands on none", () => {
    const { unmount } = renderUi(<RoleRow projectId="p1" role={role} names={new Map()} places={{ slots: 8, shifts: 2 }} />);
    expect(screen.getByText("4 per shift · 8 plekken in 2 shifts")).toBeTruthy();
    unmount();
    renderUi(<RoleRow projectId="p1" role={role} names={new Map()} places={{ slots: 0, shifts: 0 }} />);
    expect(screen.getByText("4 per shift · nog op geen shift")).toBeTruthy();
  });
});
