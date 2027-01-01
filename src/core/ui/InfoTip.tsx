import { type CSSProperties, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "./focus";

export interface InfoTipProps {
  /** The explanation. Never the only place of what someone needs to fill something in (DESIGN 4.16). */
  text: ReactNode;
  /** Under the explanation, after a thin line: a link such as Meer in Help (HelpTip gives it). */
  more?: ReactNode;
  /** What a screen reader says for the button; Uitleg when left out. */
  label?: string;
}

/** Only one tip stays open: opening one tells the others through this event. */
const OPEN_EVENT = "kordis-infotip-open";

type Side = "center" | "left" | "right";

/**
 * The ? with an explanation (OMBOUWPLAN Deel A, De ? met uitleg; DESIGN 11.6). Hover and focus show it, a
 * click keeps it open, Esc or a click elsewhere closes it. It opens to the left when there is no room on the
 * right. Closed it takes no room, so the page never shifts. It knows no routes: the link comes in as more.
 */
export function InfoTip({ text, more, label }: InfoTipProps) {
  const t = useText();
  const id = useId();
  const wrap = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [side, setSide] = useState<Side>("center");
  const [place, setPlace] = useState<CSSProperties>({});
  const open = hover || focus || pinned;

  // The box stands fixed under the button, so a card or a cut-off title around it never hides it (in a summary too).
  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      if (!button.current) return;
      const rect = button.current.getBoundingClientRect();
      const middle = rect.left + rect.width / 2;
      const half = 135;
      const edge = 12;
      const top = rect.bottom + 6;
      if (middle + half > window.innerWidth - edge) {
        setSide("right");
        setPlace({ top, right: Math.max(edge, window.innerWidth - rect.right - 8) });
      } else if (middle - half < edge) {
        setSide("left");
        setPlace({ top, left: Math.max(edge, rect.left - 8) });
      } else {
        setSide("center");
        setPlace({ top, left: middle - half });
      }
    };
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const others = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) {
        setPinned(false);
        setHover(false);
        setFocus(false);
      }
    };
    document.addEventListener(OPEN_EVENT, others);
    return () => document.removeEventListener(OPEN_EVENT, others);
  }, [open, id]);

  useEffect(() => {
    if (open) document.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
  }, [open, id]);

  useEffect(() => {
    if (!pinned) return;
    const outside = (event: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(event.target as Node)) {
        setPinned(false);
        setHover(false);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [pinned]);

  function close() {
    setPinned(false);
    setHover(false);
    setFocus(false);
  }

  return (
    <span
      ref={wrap}
      data-infotip=""
      className="relative inline-flex flex-none align-middle"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(event) => {
        if (!wrap.current?.contains(event.relatedTarget as Node | null)) {
          setFocus(false);
          setPinned(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          close();
          button.current?.focus();
          // Focus came back to the button, but the tip stays closed until the next move.
          setTimeout(() => setFocus(false));
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label={label ?? t("common.tip.label")}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={(event) => {
          // In the head of an accordion the click opens the tip, not the row.
          event.preventDefault();
          setPinned((value) => !value);
        }}
        className={cx(
          "grid size-[18px] place-items-center rounded-full border border-border-default bg-surface text-[11px] leading-none font-semibold text-text-secondary hover:text-text-primary",
          focusRing,
        )}
      >
        ?
      </button>
      <span
        id={id}
        role={more ? undefined : "tooltip"}
        hidden={!open}
        data-infotip-box={side}
        style={place}
        className="fixed z-50 block w-[270px] max-w-[calc(100vw-24px)] rounded-[10px] bg-text-primary px-3 py-2.5 text-left text-[12.5px] leading-[18px] font-normal tracking-normal normal-case text-text-inverse whitespace-normal shadow-md"
      >
        <span className="block">{text}</span>
        {more && (
          <span className="mt-2 block border-t border-text-inverse/15 pt-2 font-semibold text-text-on-dark-link">
            {more}
          </span>
        )}
      </span>
    </span>
  );
}
