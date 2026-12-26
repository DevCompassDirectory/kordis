// The texts of Crew leveren (J11 to J14, namespaces crewRequests and crew) load with its pages (ARCHITECTUUR 3.2).
import crew from "./locales/nl/crew.json";
import crewRequests from "./locales/nl/crewRequests.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "crewRequests")) i18next.addResourceBundle("nl", "crewRequests", crewRequests);
if (!i18next.hasResourceBundle("nl", "crew")) i18next.addResourceBundle("nl", "crew", crew);
