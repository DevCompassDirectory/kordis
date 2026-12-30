import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { useReducedMotion } from "~/site/motion";
import { MAIN_ID } from "./SiteFrame";

/** How far down, in screens, before the button comes. */
const AFTER_SCREENS = 0.75;

/**
 * Terug naar boven (ARCHITECTUUR 3.156): a round button at the bottom right, once the page is scrolled more
 * than three quarters of a screen. Dark on the light page and light on the dark one, so it stands out. Before that it is not there at all, so it is no stop for the keyboard. It
 * scrolls to the top, at once with less motion, and puts the focus on the content, past the menu.
 */
export function BackToTop() {
  const text = useText();
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      setShown(window.scrollY > window.innerHeight * AFTER_SCREENS);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  if (!shown) return null;
  return (
    <button
      type="button"
      data-back-to-top=""
      aria-label={text("site.nav.toTop")}
      title={text("site.nav.toTop")}
      onClick={() => {
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        document.getElementById(MAIN_ID)?.focus({ preventScroll: true });
      }}
      className={cx(
        "fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-text-primary text-surface shadow-[0_4px_14px_rgba(23,21,43,0.22)] transition-[background-color,opacity] hover:opacity-90 md:right-6 md:bottom-6",
        focusRing,
      )}
    >
      <ArrowUp aria-hidden="true" size={19} strokeWidth={2} />
    </button>
  );
}
