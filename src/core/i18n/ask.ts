// The texts of the step Uitvragen of a project (namespace ask, J16, TEKSTEN-APP-MPA 3a) load with that step.
import ask from "./locales/nl/ask.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "ask")) i18next.addResourceBundle("nl", "ask", ask);
