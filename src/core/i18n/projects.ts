// The texts of the projects (namespaces projects and project) load with their pages (ARCHITECTUUR 3.2, 3.62).
import "./abroad";
import "./agreement";
import "./planning";
import chain from "./locales/nl/chain.json";
import cost from "./locales/nl/cost.json";
import days from "./locales/nl/days.json";
import history from "./locales/nl/history.json";
import job from "./locales/nl/job.json";
import people from "./locales/nl/people.json";
import project from "./locales/nl/project.json";
import projectDocs from "./locales/nl/projectDocs.json";
import projects from "./locales/nl/projects.json";
import team from "./locales/nl/team.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "project")) i18next.addResourceBundle("nl", "project", project);
if (!i18next.hasResourceBundle("nl", "projects")) i18next.addResourceBundle("nl", "projects", projects);
if (!i18next.hasResourceBundle("nl", "people")) i18next.addResourceBundle("nl", "people", people);
// The messages and the withdraw of a job read on the tab Mensen too (2.8).
if (!i18next.hasResourceBundle("nl", "job")) i18next.addResourceBundle("nl", "job", job);
// The tabs Documenten and Buitenland (2.13).
if (!i18next.hasResourceBundle("nl", "projectDocs")) i18next.addResourceBundle("nl", "projectDocs", projectDocs);
// The tab Keten (2.15).
if (!i18next.hasResourceBundle("nl", "chain")) i18next.addResourceBundle("nl", "chain", chain);
// The tab Historie (2.17).
if (!i18next.hasResourceBundle("nl", "history")) i18next.addResourceBundle("nl", "history", history);
// The tab Dagen (P.7).
if (!i18next.hasResourceBundle("nl", "days")) i18next.addResourceBundle("nl", "days", days);
// The tab Inhuur (P.9).
if (!i18next.hasResourceBundle("nl", "team")) i18next.addResourceBundle("nl", "team", team);
// The tab Kosten, the card in Inplannen and the block in Projecten (O.54).
if (!i18next.hasResourceBundle("nl", "cost")) i18next.addResourceBundle("nl", "cost", cost);
