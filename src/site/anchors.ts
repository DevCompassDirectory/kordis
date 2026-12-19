// The anchors of the parts of Mensen en dossiers (A3, section 3). Home links to them; the page itself
// uses the same ids from V.6. An anchor in a link never changes once it is on the site.
import { href } from "~/core/routing/paths";

export const featureAnchors = {
  passport: "paspoort",
  terms: "afspraken",
  project: "project",
  inquiry: "uitvraag",
  hire: "inhuren",
  dossier: "dossier",
  outcome: "uitkomst",
  signing: "tekenen",
  abroad: "buitenland",
  chain: "ketens",
  documents: "documenten",
  bundle: "bundel",
} as const;

export type FeatureAnchor = keyof typeof featureAnchors;

export function featureHref(part: FeatureAnchor): string {
  return `${href("featuresPeople")}#${featureAnchors[part]}`;
}
