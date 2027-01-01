// Parkeren in Opzet and Praktisch beside the chat (O.55): what is filled in stands there, what is not is left out.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "~/core/i18n/projects";
import { renderUi } from "~/test/render";
import { ProjectFactsCard } from "~/modules/projects/components/ProjectFactsCard";
import { dialNumber, firstShift, hasPractical, placeLine, ProjectPractical } from "~/modules/projects/components/ProjectPractical";
import type { PlanningShift } from "~/modules/projects/planning";
import { contactFrom, type Project } from "~/modules/projects/projects";
import { projectSchema, emptyProject } from "~/modules/projects/projectSchema";

const project = {
  id: "p1",
  name: "Festival Zuid",
  startsOn: "2027-01-15",
  endsOn: "2027-01-17",
  locationName: "Park Zuid",
  city: "Eindhoven",
  address: "Parklaan 1, Eindhoven",
  countryCode: "NL",
  reference: null,
  clientName: null,
  archivedAt: null,
  leads: [],
  contact: { name: "Jeroen Kok", phone: "06 12 34 56 78", email: null, parking: "P2 aan de Parklaan" },
} as unknown as Project;

const shift = (id: string, day: string, time: string): PlanningShift => ({
  id,
  day,
  name: "Opbouw",
  startsAt: `${day}T${time}:00+01:00`,
  endsAt: `${day}T18:00:00+01:00`,
  needs: [],
  people: [],
});

describe("Parkeren and Praktisch", () => {
  it("reads parking from the contact, and a contact with only parking still counts", () => {
    expect(contactFrom({ name: null, parking: "P2" })).toEqual({ name: null, phone: null, email: null, parking: "P2" });
    expect(contactFrom({ name: "Jeroen" })?.parking).toBeNull();
  });

  it("allows parking up to 200 characters", () => {
    expect(projectSchema.safeParse({ ...emptyProject(), name: "X", startsOn: "2027-01-01", endsOn: "2027-01-01", parking: "a".repeat(200) }).success).toBe(true);
    const long = projectSchema.safeParse({ ...emptyProject(), name: "X", startsOn: "2027-01-01", endsOn: "2027-01-01", parking: "a".repeat(201) });
    expect(long.success ? null : long.error.issues[0]?.message).toBe("long");
  });

  it("shows Parkeren in Opzet only when it is filled in", () => {
    const { unmount } = renderUi(<ProjectFactsCard project={project} />);
    expect(screen.getByText("Parkeren")).toBeTruthy();
    expect(screen.getByText("P2 aan de Parklaan")).toBeTruthy();
    unmount();
    renderUi(<ProjectFactsCard project={{ ...project, contact: { ...project.contact!, parking: null } }} />);
    expect(screen.queryByText("Parkeren")).toBeNull();
  });

  it("Praktisch: where, parking, who is on location with his phone, and the first shift", () => {
    renderUi(<ProjectPractical project={project} shifts={[shift("s2", "2027-01-16", "08:00"), shift("s1", "2027-01-15", "07:30")]} />);
    expect(screen.getByRole("heading", { name: "Praktisch" })).toBeTruthy();
    expect(screen.getByText("Park Zuid, Parklaan 1, Eindhoven")).toBeTruthy();
    expect(screen.getByText("P2 aan de Parklaan")).toBeTruthy();
    expect(screen.getByRole("link", { name: "06 12 34 56 78" }).getAttribute("href")).toBe("tel:0612345678");
    expect(screen.getByText("vr 15 jan, 07:30")).toBeTruthy();
  });

  it("leaves out what is not known, and the city when the address has it", () => {
    expect(placeLine({ locationName: "MECC", address: null, city: "Maastricht" })).toBe("MECC, Maastricht");
    // A street that starts like the city does not name it.
    expect(placeLine({ locationName: null, address: "Edelweissstraat 4", city: "Ede" })).toBe("Edelweissstraat 4, Ede");
    expect(placeLine({ locationName: null, address: "Markt 1, Ede", city: "Ede" })).toBe("Markt 1, Ede");
    expect(dialNumber("+31 (0)6 12 34 56 78")).toBe("+31612345678");
    expect(hasPractical({ ...project, locationName: null, address: null, city: null, contact: null })).toBe(false);
    expect(hasPractical({ ...project, locationName: null, address: null, city: null, contact: null }, [shift("s1", "2027-01-15", "07:30")])).toBe(true);
    expect(firstShift([])).toBeNull();
    renderUi(<ProjectPractical project={{ ...project, contact: null }} />);
    expect(screen.queryByText("Parkeren")).toBeNull();
    expect(screen.queryByText("Op locatie")).toBeNull();
    expect(screen.queryByText("Eerste shift")).toBeNull();
  });
});
