// The texts of Mijn voorwaarden (namespace ownTerms) load with its page (ARCHITECTUUR 3.2, 3.60).
import ownTerms from "./locales/nl/ownTerms.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "ownTerms")) i18next.addResourceBundle("nl", "ownTerms", ownTerms);
