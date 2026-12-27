// The texts of E13 (namespace inquiries) load with it (ARCHITECTUUR 3.2, 3.76). Since U.8 the answer of the
// zzp'er (F7, F8, D4) has its own texts in askAnswer. The words of terms and of a link page come with them.
import "./agreement";
import "./links";
import inquiries from "./locales/nl/inquiries.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "inquiries")) i18next.addResourceBundle("nl", "inquiries", inquiries);
