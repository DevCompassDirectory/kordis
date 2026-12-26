// The names of the roles (common.role.*) and what each may (E00 1, H3 3 point 4).
import type { InviteRole, TeamRole } from "~/core/auth/team";

export const roleKey = {
  owner: "common.role.owner",
  planner: "common.role.planner",
  project_lead: "common.role.project_lead",
  employee: "common.role.employee",
  crew: "common.role.crew",
} as const satisfies Record<TeamRole, string>;

export const roleCanKey = {
  planner: "common.role.planner.can",
  project_lead: "common.role.project_lead.can",
  employee: "common.role.employee.can",
  crew: "common.role.crew.can",
} as const satisfies Record<InviteRole, string>;

type Cell = "yes" | "no" | "own" | "onProject" | "leadCreate" | "leadNetwork";
// The rows of E00 1, in its order: owner, planner, project lead, employee.
export const rights: Array<{ row: string; cells: [Cell, Cell, Cell, Cell] }> = [
  { row: "projectCreate", cells: ["yes", "yes", "leadCreate", "no"] },
  { row: "projectEdit", cells: ["yes", "yes", "own", "no"] },
  { row: "leads", cells: ["yes", "yes", "no", "no"] },
  { row: "roles", cells: ["yes", "yes", "own", "no"] },
  { row: "hire", cells: ["yes", "yes", "own", "no"] },
  { row: "finish", cells: ["yes", "yes", "own", "no"] },
  { row: "lock", cells: ["yes", "yes", "no", "no"] },
  { row: "doubt", cells: ["yes", "yes", "no", "no"] },
  { row: "confirmation", cells: ["yes", "yes", "no", "no"] },
  { row: "export", cells: ["yes", "yes", "no", "no"] },
  { row: "prices", cells: ["yes", "yes", "own", "no"] },
  { row: "passport", cells: ["yes", "yes", "own", "no"] },
  { row: "network", cells: ["yes", "yes", "leadNetwork", "no"] },
  { row: "networkInvite", cells: ["yes", "yes", "no", "no"] },
  { row: "agreements", cells: ["yes", "yes", "no", "no"] },
  { row: "request", cells: ["yes", "yes", "no", "no"] },
  // Crew (E00 1, TEKSTEN-APP-MPB 13): yes for owner and planner, no for project lead and employee.
  { row: "crewRequest", cells: ["yes", "yes", "no", "no"] },
  { row: "crewAgreements", cells: ["yes", "yes", "no", "no"] },
  { row: "crewSupply", cells: ["yes", "yes", "no", "no"] },
  { row: "crewInvite", cells: ["yes", "yes", "no", "no"] },
  // Berichten (E00 1, P.14): the chat of a project for the leader on his own projects, for an employee the projects he
  // stands on (Als hij erop staat); Berichten for everyone.
  { row: "chat", cells: ["yes", "yes", "own", "onProject"] },
  { row: "messages", cells: ["yes", "yes", "yes", "yes"] },
  { row: "signAll", cells: ["yes", "yes", "own", "no"] },
  { row: "history", cells: ["yes", "yes", "no", "no"] },
  { row: "admin", cells: ["yes", "no", "no", "no"] },
  { row: "own", cells: ["yes", "yes", "yes", "yes"] },
];
