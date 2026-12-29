import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { setTheme, shownTheme } from "~/core/ui/theme";

/**
 * The switch between light and dark (DESIGN-SITE 3). The choice is kept in localStorage under
 * kordis-theme, as the table on the cookie page says, and the script in root.tsx applies it first.
 */
export function ThemeSwitch() {
  const text = useText();

  function toggle() {
    setTheme(shownTheme() === "dark" ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={text("site.nav.theme")}
      className={cx(
        "grid size-11 flex-none cursor-pointer place-items-center rounded-[9px] border-0 bg-transparent text-text-secondary ring-1 ring-border-default ring-inset hover:bg-surface hover:text-text-primary",
        focusRing,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
        <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
      </svg>
    </button>
  );
}
