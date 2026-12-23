// The texts of abroad (namespace abroad) load with the tab Buitenland, D2 and F4 (ARCHITECTUUR 3.2, 3.74).
import abroad from "./locales/nl/abroad.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "abroad")) i18next.addResourceBundle("nl", "abroad", abroad);
