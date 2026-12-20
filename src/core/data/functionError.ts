// From the code of a function to a text (COMPONENTS 6.2, ARCHITECTUUR 3.5 and 3.36). A function never
// answers with a text, and technical text from the server never reaches the screen. A code the app does
// not know gets the general text: that is the check of step 0.2.
import type { TextKey, TextValues } from "~/core/i18n/resources";
import type { FunctionError } from "./callFunction";

export interface ErrorText {
  key: TextKey;
  values?: TextValues;
  /** For cannot_hire: the page shows the link to Modules en abonnement beside the text. */
  modulesLink?: boolean;
}

const generic: ErrorText = { key: "common.error.generic" };

const cannotHire: Record<string, TextKey> = {
  cancelled: "common.error.cannotHire.cancelled",
  pilot_ended: "common.error.cannotHire.pilotEnded",
  free_used: "common.error.cannotHire.freeUsed",
};

/**
 * The text for an error. invalid_input with a field belongs under that field (Field.error), so the
 * form handles it itself; here it is the general text. Conflict, locked, the codes of a link and
 * wrong_account get their own texts with the pages that need them (0.7 and later).
 */
export function errorText(error: Pick<FunctionError, "code" | "minutes" | "reason"> | null | undefined): ErrorText {
  switch (error?.code) {
    case "not_found":
      return { key: "common.error.notFound" };
    case "rate_limited":
      return typeof error.minutes === "number" && error.minutes > 0
        ? { key: "common.error.tooMany", values: { minutes: error.minutes } }
        : generic;
    case "cannot_hire": {
      const key = error.reason ? cannotHire[error.reason] : undefined;
      return key ? { key, modulesLink: true } : generic;
    }
    default:
      return generic;
  }
}
