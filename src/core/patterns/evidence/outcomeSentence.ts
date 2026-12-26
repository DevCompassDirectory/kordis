import type { TextKey, TextValues } from "~/core/i18n/resources";
import type { ViewpointDirection } from "~/core/patterns/types";

/** The four fixed sentences under an outcome (DOSSIER 4.3), with the number written out. */
export function outcomeSentence(viewpoints: ViewpointDirection[]): {
  key: TextKey;
  values?: TextValues;
  /** The count is a word, filled in by the caller from common.count. */
  countKey?: TextKey;
  named: ViewpointDirection[];
} {
  const employment = viewpoints.filter(
    (viewpoint) => viewpoint.direction === "employment",
  );
  if (employment.length === 0) {
    const all =
      viewpoints.length > 0 &&
      viewpoints.every((viewpoint) => viewpoint.direction === "independent");
    return {
      key: all
        ? "dossier.outcome.sentence.all"
        : "dossier.outcome.sentence.none",
      named: [],
    };
  }
  if (employment.length === 1)
    return { key: "dossier.outcome.sentence.one", named: employment };
  const count = Math.min(employment.length, 9);
  return {
    key: "dossier.outcome.sentence.many",
    countKey: `common.count.${count}` as TextKey,
    named: employment,
  };
}
