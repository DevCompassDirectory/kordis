// The texts of the Startpunt (namespace start) load with its page (ARCHITECTUUR 3.2, 3.79).
import start from "./locales/nl/start.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "start")) i18next.addResourceBundle("nl", "start", start);
