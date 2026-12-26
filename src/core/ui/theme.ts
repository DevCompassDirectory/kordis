// Light, dark, or as the device is (DESIGN-SITE 3, H1 3, ARCHITECTUUR 3.42). The choice is kept in
// localStorage under kordis-theme, as the table on the cookie page says; the script in root.tsx applies
// it before the page shows. As the device is: no choice kept, and the page follows the device.
export type ThemeChoice = "light" | "dark" | "system";
export const themeKey = "kordis-theme";

export function readTheme(): ThemeChoice {
  try {
    const kept = window.localStorage.getItem(themeKey);
    return kept === "light" || kept === "dark" ? kept : "system";
  } catch {
    return "system";
  }
}

/** The theme as it shows now: the choice, or the device. */
export function shownTheme(): "light" | "dark" {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function setTheme(choice: ThemeChoice): void {
  if (choice === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = choice;
  try {
    if (choice === "system") window.localStorage.removeItem(themeKey);
    else window.localStorage.setItem(themeKey, choice);
  } catch {
    // A browser that keeps nothing still switches for this visit.
  }
}
