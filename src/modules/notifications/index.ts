// Meldingen (G3, step 3.3). The bell sits in the rail of the app; the preferences (H5) are a page of
// Instellingen and read and write through the functions here.
export { NotificationBell } from "./components/NotificationBell";
export { RecentNotifications } from "./components/RecentNotifications";
export { useNotificationCount } from "./useNotifications";
export { fetchPreferences, mailGroups, notificationKeys, savePreference } from "./notifications";
export type { MailGroup, MailPreferences } from "./notifications";
