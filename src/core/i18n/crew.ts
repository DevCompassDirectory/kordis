// The texts of Afspraken met crew-leveranciers (J10, namespace crewAgreements) load with the pages that show them:
// J10 itself and the supplier rows of Netwerk (ARCHITECTUUR 3.2, 3.107).
import crewAgreements from "./locales/nl/crewAgreements.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "crewAgreements")) i18next.addResourceBundle("nl", "crewAgreements", crewAgreements);
