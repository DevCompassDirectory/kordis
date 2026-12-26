// The texts of the chat of a project and Berichten (J4, J8, namespaces chat and messages) load with the pages and
// the blocks that show a conversation (ARCHITECTUUR 3.2).
import chat from "./locales/nl/chat.json";
import messages from "./locales/nl/messages.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "chat")) i18next.addResourceBundle("nl", "chat", chat);
if (!i18next.hasResourceBundle("nl", "messages")) i18next.addResourceBundle("nl", "messages", messages);
