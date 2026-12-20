// The texts of the admin (T, ARCHITECTUUR 3.46) load per part: only the admin imports this file.
import admin from "./locales/nl/admin.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "admin")) i18next.addResourceBundle("nl", "admin", admin);
