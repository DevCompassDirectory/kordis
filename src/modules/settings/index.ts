// Instellingen (H1 to H8). Built so far: Account (H1), Onderneming (H2), Team en rollen (H3), Rollen (H4),
// Modules en abonnement, Meldingsvoorkeuren (H5, 3.3), Agenda koppelen (H6, 3.4) and Gegevens en privacy
// (H7, step 2.18). The block of Agenda koppelen also stands on a project (E4).
export { CalendarFeedBlock } from "./components/calendar/CalendarFeedBlock";
export { HowToAdd } from "./components/calendar/HowToAdd";
export { useCalendarFeedStatus } from "./calendarFeed";
export { builtSettings, settingsNavigation } from "./settingsNav";
export type { SettingsNavItem, SettingsRoute } from "./settingsNav";
