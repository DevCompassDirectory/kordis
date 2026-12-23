// The texts of Gegevens en privacy (H7) load per part (ARCHITECTUUR 3.2): only that page imports this file.
import privacy from "./locales/nl/privacy.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "privacy")) i18next.addResourceBundle("nl", "privacy", privacy);
