// The texts of the work passport (namespace passport) load with its pages (ARCHITECTUUR 3.2, 3.57).
import passport from "./locales/nl/passport.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "passport")) i18next.addResourceBundle("nl", "passport", passport);
