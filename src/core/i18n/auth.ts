// The texts of logging in (namespace auth) load per part (ARCHITECTUUR 3.2, 3.38): only the pages of
// group C import this file, so the site never carries them.
import auth from "./locales/nl/auth.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "auth")) i18next.addResourceBundle("nl", "auth", auth);
