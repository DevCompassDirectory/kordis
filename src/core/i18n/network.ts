// The texts of the network (namespaces network, person, clients, client and intro) load with their pages
// (ARCHITECTUUR 3.2, 3.64).
import client from "./locales/nl/client.json";
import clients from "./locales/nl/clients.json";
import intro from "./locales/nl/intro.json";
import network from "./locales/nl/network.json";
import person from "./locales/nl/person.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "network")) i18next.addResourceBundle("nl", "network", network);
if (!i18next.hasResourceBundle("nl", "person")) i18next.addResourceBundle("nl", "person", person);
if (!i18next.hasResourceBundle("nl", "clients")) i18next.addResourceBundle("nl", "clients", clients);
if (!i18next.hasResourceBundle("nl", "client")) i18next.addResourceBundle("nl", "client", client);
if (!i18next.hasResourceBundle("nl", "intro")) i18next.addResourceBundle("nl", "intro", intro);
