import type { LegalDocument } from "~shared/legal.ts";
import type { RouteKey } from "~/core/routing/paths";

// The five legal pages (B1 to B5, ARCHITECTUUR 3.30): which route shows which text in content/juridisch.
// The pilot agreement has no page: the sign-up shows it (C3). Also read by routes.ts, so nothing but data.
export const legalPages = [
  { route: "terms", document: "terms" },
  { route: "privacy", document: "privacy" },
  { route: "imprint", document: "imprint" },
  { route: "dpa", document: "dpa" },
  { route: "cookies", document: "cookies" },
] as const satisfies readonly { route: RouteKey; document: LegalDocument }[];
