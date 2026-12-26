import type { ActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";

export interface NewAction {
  route: "projectNew" | "inquiryNew";
  labelKey: "app.top.new.project" | "app.top.new.inquiry";
}

/**
 * What the button + in the top bar makes for this company (DESIGN 5.4, ARCHITECTUUR 3.114): only the routes
 * that make something and that the role may use. A project leader leads a project but does not start one,
 * and a sole trader only hires once Zelf mensen inhuren is on. Empty: no button.
 */
export function newActions(party: Pick<ActiveParty, "kind" | "role" | "canHostProjects">): NewAction[] {
  const hires = party.kind === "company" || party.canHostProjects;
  if (!hires) return [];
  const actions: NewAction[] = [];
  if (hasPermission(party.role, "project.manage")) actions.push({ route: "projectNew", labelKey: "app.top.new.project" });
  if (party.kind === "company" && hasPermission(party.role, "inquiry.manage")) {
    actions.push({ route: "inquiryNew", labelKey: "app.top.new.inquiry" });
  }
  return actions;
}
