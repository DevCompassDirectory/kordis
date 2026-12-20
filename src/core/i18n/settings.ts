// The texts of Instellingen (H1 to H8) load per part (ARCHITECTUUR 3.2, 3.42): only those pages import
// this file.
import settings from "./locales/nl/settings.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "settings")) i18next.addResourceBundle("nl", "settings", settings);
