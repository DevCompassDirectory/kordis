// The properties next to Opzet (D.7, ARCHITECTUUR 3.116): the facts of the project in blocks, with Wijzigen.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "~/core/i18n/projects";
import { renderUi } from "~/test/render";
import { ProjectProperties } from "~/modules/projects/components/ProjectProperties";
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
  contact: { name: "Henk", phone: "06 12345678", email: null },
} as unknown as Project;

describe("ProjectProperties", () => {
  it("shows where and when, the lead and the contact on location, each with Wijzigen", () => {
    renderUi(<ProjectProperties project={base} />);
    expect(screen.getByText("Periode")).toBeTruthy();
    expect(screen.getByText("11-01-2027")).toBeTruthy();
    expect(screen.getByText("Maastricht")).toBeTruthy();
    expect(screen.getByText("AR-27")).toBeTruthy();
    expect(screen.getByText("06 12345678")).toBeTruthy();
    // No end client: the row is not there, not empty.
    expect(screen.queryByText("Eindklant")).toBeNull();
    expect(screen.getAllByRole("button", { name: /Wijzigen/ })).toHaveLength(3);
  });

  it("has no Wijzigen on an archived project", () => {
    renderUi(
      <ProjectProperties
        project={{ ...base, archivedAt: "2027-02-01T10:00:00Z" }}
      />,
    );
    expect(screen.queryByRole("button", { name: /Wijzigen/ })).toBeNull();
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

  it("shows the places in the shifts when the project has shifts, and the number of the role without", () => {
    const { unmount } = renderUi(
      <RoleRow
        projectId="p1"
        role={role}
        names={new Map()}
        onRemove={() => undefined}
        places={8}
      />,
    );
    expect(screen.getByText(/8 plekken/)).toBeTruthy();
    expect(screen.queryByText(/4 nodig/)).toBeNull();
    unmount();
    renderUi(
      <RoleRow
        projectId="p1"
        role={role}
        names={new Map()}
        onRemove={() => undefined}
      />,
    );
    expect(screen.getByText(/4 nodig/)).toBeTruthy();
  });
});
