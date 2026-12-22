// The texts of Persoon inhuren (namespace hire) load with E6 and the dialog on E12 (ARCHITECTUUR 3.2, 3.67).
import hire from "./locales/nl/hire.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "hire")) i18next.addResourceBundle("nl", "hire", hire);
