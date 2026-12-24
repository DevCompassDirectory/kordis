// The texts of availability (F5 and AvailabilityStrip) load with the pages that use them (ARCHITECTUUR 3.2).
import availability from "./locales/nl/availability.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "availability")) i18next.addResourceBundle("nl", "availability", availability);
