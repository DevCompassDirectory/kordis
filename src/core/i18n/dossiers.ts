// The texts of afronden per persoon (namespace complete) load with its page (ARCHITECTUUR 3.2, 3.70), with
// the intake for the summary at question 12 and 13.
import "./intake";
import complete from "./locales/nl/complete.json";
import dossiers from "./locales/nl/dossiers.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "complete")) i18next.addResourceBundle("nl", "complete", complete);
// The overview of dossiers (E7, 2.17).
if (!i18next.hasResourceBundle("nl", "dossiers")) i18next.addResourceBundle("nl", "dossiers", dossiers);
