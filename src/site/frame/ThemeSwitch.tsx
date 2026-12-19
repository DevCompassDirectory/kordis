import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";

type Theme = "light" | "dark";

function current(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * The switch between light and dark (DESIGN-SITE 3). The choice is kept in localStorage under
 * kordis-theme, as the table on the cookie page says, and the script in root.tsx applies it first.
 */
export function ThemeSwitch() {
  const text = useText();

  function toggle() {
    const next: Theme = current() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("kordis-theme", next);
    } catch {
      // A browser that keeps nothing still switches for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={text("site.nav.theme")}
      className={cx(
        "grid size-9 flex-none cursor-pointer place-items-center rounded-md border border-border-default bg-transparent text-text-secondary hover:text-text-primary",
        focusRing,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
        <circle
          cx="8"
          cy="8"
          r="6.25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
      </svg>
    </button>
  );
}
