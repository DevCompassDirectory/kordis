// The texts of Terugblik (J9, namespace review) load with its pages (ARCHITECTUUR 3.2).
import review from "./locales/nl/review.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "review"))
  i18next.addResourceBundle("nl", "review", review);
