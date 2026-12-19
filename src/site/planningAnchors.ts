// The anchors of the functions on Planning (A04 3). Functies links to them. An anchor in a link never
// changes once it is on the site. The order is the order of the page.
import { href } from "~/core/routing/paths";

export const planningAnchors = {
  shifts: "dagen",
  team: "team",
  staff: "personeel",
  crew: "crew",
  replacement: "ziek",
  board: "planbord",
  chat: "chat",
  calendar: "agenda",
  reuse: "hergebruik",
  review: "beoordelen",
} as const;

export type PlanningAnchor = keyof typeof planningAnchors;

export function planningHref(part: PlanningAnchor): string {
  return `${href("featuresPlanning")}#${planningAnchors[part]}`;
}
