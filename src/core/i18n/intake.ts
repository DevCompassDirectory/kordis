// The texts of the entrepreneur intake (namespace intake) load with the pages that use them
// (ARCHITECTUUR 3.2): the passport shows the notices from step 1.2, the intake itself comes in 1.3.
import intake from "./locales/nl/intake.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "intake")) i18next.addResourceBundle("nl", "intake", intake);
