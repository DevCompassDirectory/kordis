// The texts of the supplier in an inquiry and of sharing in a crew (namespace crewAsk, J10 to J13, F9,
// TEKSTEN-APP-MPB 14) load with those pages.
import crewAsk from "./locales/nl/crewAsk.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "crewAsk")) i18next.addResourceBundle("nl", "crewAsk", crewAsk);
