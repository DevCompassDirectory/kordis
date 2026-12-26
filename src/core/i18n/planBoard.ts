// The texts of Het Planbord (J5, namespace planBoard) load with its page and with WeekNav, which uses the words of
// the week (ARCHITECTUUR 3.2).
import planBoard from "./locales/nl/planBoard.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "planBoard"))
  i18next.addResourceBundle("nl", "planBoard", planBoard);
