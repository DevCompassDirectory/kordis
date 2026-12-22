import type { FunctionError } from "~/core/data/callFunction";
import type { TextFunction } from "~/core/i18n/useText";

/** What a failed call to propose-terms, respond-to-terms or end-standing-agreement says. */
export function failureText(error: FunctionError, text: TextFunction): string {
  if (error.code === "conflict") return text("agreement.turn");
  if (error.code === "invalid_input") return text("common.state.failed.body");
  return text("common.error.generic");
}
