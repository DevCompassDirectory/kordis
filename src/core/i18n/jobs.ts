// The texts of the jobs of a zzp'er (namespaces job and jobs) load with D2, F3 and F4 (ARCHITECTUUR 3.2,
// 3.68). The words of a proposal come with them.
import "./abroad";
import "./agreement";
import job from "./locales/nl/job.json";
import jobs from "./locales/nl/jobs.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "job")) i18next.addResourceBundle("nl", "job", job);
if (!i18next.hasResourceBundle("nl", "jobs")) i18next.addResourceBundle("nl", "jobs", jobs);
