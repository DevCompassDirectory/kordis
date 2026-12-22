// The texts of a standing agreement (namespace agreement) load with E12 and F9 (ARCHITECTUUR 3.2, 3.66).
import agreement from "./locales/nl/agreement.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "agreement")) i18next.addResourceBundle("nl", "agreement", agreement);
