// The texts of a shift (namespace shift) load with every page of Planning: the project, the job, the agenda
// (ARCHITECTUUR 3.2, 3.94). ShiftLine and the other parts of core/patterns/planning read them.
import shift from "./locales/nl/shift.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "shift")) i18next.addResourceBundle("nl", "shift", shift);
