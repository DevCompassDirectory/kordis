// The check of step F.2: an unknown text key is a type error. `tsc` fails when a line marked
// with @ts-expect-error compiles, so this file proves the rule. It is never imported.
import type { TextFunction } from "~/core/i18n/useText";

export function textKeysAreChecked(t: TextFunction) {
  t("common.save");
  t("site.stage.available");
  t("status.step.missing", { count: 2 });
  t("common.since", { date: "1 mei" });

  // @ts-expect-error a key that is in no document
  t("common.doesNotExist");
  // @ts-expect-error a namespace that does not exist
  t("nowhere.save");
  // @ts-expect-error a plural form is not a key of its own
  t("status.step.missing_one");
  // @ts-expect-error the key is written without its namespace
  t("save");
}
