import { describe, expect, it } from "vitest";
import { newActions } from "./newActions";

const routes = (party: Parameters<typeof newActions>[0]) => newActions(party).map((a) => a.route);

describe("What + makes (ARCHITECTUUR 3.114)", () => {
  it("gives an owner and a planner of a company a project and an inquiry", () => {
    expect(routes({ kind: "company", role: "owner", canHostProjects: true })).toEqual(["projectNew", "inquiryNew"]);
    expect(routes({ kind: "company", role: "planner", canHostProjects: true })).toEqual(["projectNew", "inquiryNew"]);
  });

  it("gives a project leader, an employee and crew nothing", () => {
    for (const role of ["project_lead", "employee", "crew"] as const) {
      expect(routes({ kind: "company", role, canHostProjects: true })).toEqual([]);
    }
  });

  it("gives a sole trader a project only once he hires", () => {
    expect(routes({ kind: "sole_trader", role: "owner", canHostProjects: false })).toEqual([]);
    expect(routes({ kind: "sole_trader", role: "owner", canHostProjects: true })).toEqual(["projectNew"]);
  });
});
