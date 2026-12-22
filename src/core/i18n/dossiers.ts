// The texts of afronden per persoon (namespace complete) load with its page (ARCHITECTUUR 3.2, 3.70), with
// the intake for the summary at question 12 and 13.
import "./intake";
import complete from "./locales/nl/complete.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "complete")) i18next.addResourceBundle("nl", "complete", complete);
