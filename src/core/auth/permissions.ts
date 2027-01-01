import type { OrgRole } from "~/core/status/enums";

// Who may do what within a company (paginas/E00, KORDIS-COMPONENTS 6.6).
// The interface hides, the database guards: every key has a rule in KORDIS-DATABASE chapter 10.
//   true   always
//   "own"  only on a project the person leads (project_leads)
//   absent never
// A self-employed worker is owner of their own business, so has the rights of the first column.

type Grant = true | "own";
type Grants = Partial<Record<OrgRole, Grant>>;

export const permissions = {
  "project.create": { owner: true, planner: true, project_lead: true },
  "project.manage": { owner: true, planner: true, project_lead: "own" },
  "project.assign_lead": { owner: true, planner: true },
  "project.history": { owner: true, planner: true },
  "project.costs": { owner: true, planner: true },
  "role.manage": { owner: true, planner: true, project_lead: "own" },
  "booking.create": { owner: true, planner: true, project_lead: "own" },
  "booking.cancel": { owner: true, planner: true, project_lead: "own" },
  "dossier.complete": { owner: true, planner: true, project_lead: "own" },
  "dossier.view": { owner: true, planner: true, project_lead: "own" },
  "dossier.lock": { owner: true, planner: true },
  "dossier.decide": { owner: true, planner: true },
  "dossier.export": { owner: true, planner: true },
  "agreement.withdraw": { owner: true, planner: true },
  "terms.view": { owner: true, planner: true, project_lead: "own" },
  "passport.view": { owner: true, planner: true, project_lead: "own" },
  "network.view": { owner: true, planner: true, project_lead: "own" },
  "network.manage": { owner: true, planner: true },
  "standing_agreement.read": { owner: true, planner: true },
  // Afspraken met crew-leveranciers (J10) on both sides. A project lead sees no tab and no price (E00 open point 2).
  "crew_agreement.manage": { owner: true, planner: true },
  // Crew aanvragen en intrekken in Inhuur (J2, E00 1). A project lead sees the request and the names, never a price.
  "crew_request.manage": { owner: true, planner: true },
  // Crew leveren: answering requests and managing the crew (J11 to J15, E00 1). The role crew has none of these:
  // only his own shifts, his passport, what he signs and Berichten.
  "crew.supply": { owner: true, planner: true },
  // Het Planbord (J5): all projects of the company in a week. A project lead sees his projects in Inhuur (E00).
  "planning.board": { owner: true, planner: true },
  "inquiry.manage": { owner: true, planner: true },
  "staff.view": { owner: true, planner: true },
  "staff.roles": { owner: true, planner: true },
  "staff.rate": { owner: true },
  "document.request_all": { owner: true, planner: true, project_lead: "own" },
  "org.read": { owner: true, planner: true },
  "org.edit": { owner: true },
  "team.manage": { owner: true },
  "billing.manage": { owner: true },
} as const satisfies Record<string, Grants>;

export type PermissionKey = keyof typeof permissions;

export interface PermissionContext {
  /** The person leads the project the action is about. Only matters for "own". */
  isProjectLead?: boolean;
}

export function hasPermission(role: OrgRole, key: PermissionKey, context: PermissionContext = {}): boolean {
  const grant = (permissions[key] as Grants)[role];
  if (grant === true) return true;
  if (grant === "own") return context.isProjectLead === true;
  return false;
}
