// The texts of Meldingen (G3) and Meldingsvoorkeuren (H5) load with the shell of the app, because the bell is
// on every page (ARCHITECTUUR 3.2 and 3.84).
import notifSettings from "./locales/nl/notifSettings.json";
import notification from "./locales/nl/notification.json";
import notifications from "./locales/nl/notifications.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "notifications")) i18next.addResourceBundle("nl", "notifications", notifications);
if (!i18next.hasResourceBundle("nl", "notification")) i18next.addResourceBundle("nl", "notification", notification);
if (!i18next.hasResourceBundle("nl", "notifSettings")) i18next.addResourceBundle("nl", "notifSettings", notifSettings);
