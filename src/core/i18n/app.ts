// The texts of the app (namespace app) load per part (ARCHITECTUUR 3.2, 3.40): only the shell of the
// app imports this file, so the site never carries them.
import app from "./locales/nl/app.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "app")) i18next.addResourceBundle("nl", "app", app);
