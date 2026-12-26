// Which part of Modules en abonnement (H4) stands in which card: what is on under Wat je hebt, what is off under
// Wat je kunt aanzetten. The core for a company, or for a sole trader who has it; Zelf mensen inhuren only for a
// sole trader, and before Crew leveren, because Crew leveren needs it (H4 10).
import type { Plan } from "~/core/auth/hiring";

export type ModulesPart = "core" | "hire" | "crew";

export function modulesParts(plan: Plan): {
  have: ModulesPart[];
  more: ModulesPart[];
} {
  const have: ModulesPart[] = [];
  const more: ModulesPart[] = [];
  if (plan.kind === "company" || plan.core) have.push("core");
  if (plan.kind === "sole_trader")
    (plan.canHostProjects ? have : more).push("hire");
  (plan.canSupplyCrew ? have : more).push("crew");
  return { have, more };
}
