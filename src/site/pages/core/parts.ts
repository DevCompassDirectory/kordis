import type { TextKey } from "~/core/i18n/resources";
import { type FeatureAnchor, featureAnchors } from "~/site/anchors";
import type { AppExampleName } from "~/site/examples/AppExample";
import type { CoreSketchName } from "~/site/examples/CoreSketch";

// The twelve parts of Mensen en dossiers in the order the work runs (A03 3), each with the example
// from the app it shows, or a sketch while its page in the app is not drawn yet (A03 9.1).
export type CorePartVisual = { example: AppExampleName } | { sketch: CoreSketchName };

export interface CorePart {
  key: FeatureAnchor;
  anchor: string;
  visual: CorePartVisual;
}

const visuals: Record<FeatureAnchor, CorePartVisual> = {
  passport: { example: "passport" },
  terms: { example: "terms" },
  project: { example: "project-dossiers" },
  inquiry: { sketch: "inquiry" },
  hire: { sketch: "hire" },
  dossier: { example: "question" },
  outcome: { example: "outcomes" },
  signing: { sketch: "signing" },
  abroad: { example: "foreign" },
  chain: { sketch: "chain" },
  documents: { sketch: "documents" },
  bundle: { sketch: "bundle" },
};

export const coreParts: CorePart[] = (Object.keys(featureAnchors) as FeatureAnchor[]).map((key) => ({
  key,
  anchor: featureAnchors[key],
  visual: visuals[key],
}));

export const partTitleKey = (part: FeatureAnchor) => `site.core.${part}.title` as TextKey;
export const partBodyKey = (part: FeatureAnchor) => `site.core.${part}.body` as TextKey;
