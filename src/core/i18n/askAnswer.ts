// The texts of answering an inquiry of a project (namespace askAnswer, D4, F7, F8, TEKSTEN-APP-M2C 9) load with those pages.
import askAnswer from "./locales/nl/askAnswer.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "askAnswer")) i18next.addResourceBundle("nl", "askAnswer", askAnswer);
