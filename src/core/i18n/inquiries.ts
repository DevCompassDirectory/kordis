// The texts of the inquiry (namespaces inquiries, inquiry, myInquiries and answer) load with E13, E14, E15,
// F7, F8 and D4 (ARCHITECTUUR 3.2, 3.76). The words of terms and of a link page come with them.
import "./agreement";
import "./links";
import answer from "./locales/nl/answer.json";
import inquiries from "./locales/nl/inquiries.json";
import inquiry from "./locales/nl/inquiry.json";
import myInquiries from "./locales/nl/myInquiries.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "answer")) i18next.addResourceBundle("nl", "answer", answer);
if (!i18next.hasResourceBundle("nl", "inquiries")) i18next.addResourceBundle("nl", "inquiries", inquiries);
if (!i18next.hasResourceBundle("nl", "inquiry")) i18next.addResourceBundle("nl", "inquiry", inquiry);
if (!i18next.hasResourceBundle("nl", "myInquiries")) i18next.addResourceBundle("nl", "myInquiries", myInquiries);
