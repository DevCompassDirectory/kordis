// The texts of Agenda koppelen (H6), loaded with the page and with the window on a project (E4), step 3.4.
import calendar from "./locales/nl/calendar.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "calendar")) i18next.addResourceBundle("nl", "calendar", calendar);
