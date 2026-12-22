// The texts of the projects (namespaces projects and project) load with their pages (ARCHITECTUUR 3.2, 3.62).
import "./agreement";
import people from "./locales/nl/people.json";
import project from "./locales/nl/project.json";
import projects from "./locales/nl/projects.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "project")) i18next.addResourceBundle("nl", "project", project);
if (!i18next.hasResourceBundle("nl", "projects")) i18next.addResourceBundle("nl", "projects", projects);
if (!i18next.hasResourceBundle("nl", "people")) i18next.addResourceBundle("nl", "people", people);
