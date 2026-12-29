import { useEffect, useRef, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { useMediaQuery } from "~/site/motion";
import { SCROLL_QUERY, clamp } from "~/site/blocks/storyMotion";

/**
 * Met Kordis staat het op een plek (f-turn): the words light up one by one while it scrolls up the screen,
 * the last three in the brand colour. With less motion every word is lit.
 */
export function TurnLine() {
  const text = useText();
  const line = text("site.home.turn");
  const words = line.split(" ");
  const moves = useMediaQuery(SCROLL_QUERY);
  const ref = useRef<HTMLParagraphElement>(null);
  const [lit, setLit] = useState(words.length);

  useEffect(() => {
    if (!moves) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = ref.current;
      if (!element) return;
      const vh = window.innerHeight;
      const top = element.getBoundingClientRect().top;
      setLit(Math.round(clamp((vh * 0.92 - top) / (vh * 0.45)) * words.length));
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [moves, words.length]);

  const shown = moves ? lit : words.length;
  return (
    <p
      ref={ref}
      data-turn=""
      aria-label={line}
      className="m-0 mt-[clamp(3.5rem,8vw,6.5rem)] text-center text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1.15] font-semibold tracking-[-0.015em] text-balance"
    >
      {words.map((word, index) => (
        <span key={index} aria-hidden="true">
          <span
            data-lit={index < shown ? "" : undefined}
            className={cx(
              "transition-[opacity,color] duration-[350ms]",
              index >= shown ? "text-text-muted opacity-35" : index >= words.length - 3 ? "text-interactive" : "text-text-primary",
            )}
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
