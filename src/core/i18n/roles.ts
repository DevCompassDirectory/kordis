// The texts of the roles (namespaces roles, role and ownRoles) load with their pages (ARCHITECTUUR 3.2, 3.63).
import ownRoles from "./locales/nl/ownRoles.json";
import role from "./locales/nl/role.json";
import roles from "./locales/nl/roles.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "roles")) i18next.addResourceBundle("nl", "roles", roles);
if (!i18next.hasResourceBundle("nl", "role")) i18next.addResourceBundle("nl", "role", role);
if (!i18next.hasResourceBundle("nl", "ownRoles")) i18next.addResourceBundle("nl", "ownRoles", ownRoles);
