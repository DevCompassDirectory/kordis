// The texts of the agenda (G1) load with its page (ARCHITECTUUR 3.2).
import agenda from "./locales/nl/agenda.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "agenda")) i18next.addResourceBundle("nl", "agenda", agenda);
