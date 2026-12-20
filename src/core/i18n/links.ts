// The texts of the link pages (D00) and of the invitation (D1) load per part (ARCHITECTUUR 3.2, 3.41):
// only those pages import this file, so the site and the app never carry them.
import invite from "./locales/nl/invite.json";
import link from "./locales/nl/link.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "link")) i18next.addResourceBundle("nl", "link", link);
if (!i18next.hasResourceBundle("nl", "invite")) i18next.addResourceBundle("nl", "invite", invite);
