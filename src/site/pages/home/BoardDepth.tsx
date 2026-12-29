import { useEffect, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { eH2, eText } from "~/site/blocks/heading";
import { siteWrap } from "~/site/blocks/Section";
import { MiniBoard } from "~/site/examples/MiniBoard";
import { useMediaQuery } from "~/site/motion";
import { fragments } from "./fixtures";
import { DEPTH_QUERY, clamp, easeOut, seeded } from "~/site/blocks/storyMotion";

const SEED = 150127;

const fragment = {
  chat: "rounded-[12px_12px_12px_4px] bg-surface",
  me: "rounded-[12px_12px_4px_12px] bg-surface-tint-warm",
  note: "rounded-[10px] bg-surface-tint-warm",
  cell: "flex items-center gap-2 rounded-[4px] bg-surface py-1.5 pr-2.5 pl-1.5 font-mono text-[12.5px]",
} as const;

interface Flight {
  el: HTMLElement;
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  d: number;
}

/**
 * Al je projecten in een week (#planbord, e-depth). On a large screen with motion the block is 270vh
 * high and the board stays in view: loose notes float in front of it and fade, and the bars come out of
 * the depth and land row by row on their day; scrolling back turns it back. The chance comes from one
 * seed, so every visit is the same. Otherwise, and built in advance, the board stands in its end state.
 */
export function BoardDepth() {
  const text = useText();
  const live = useMediaQuery(DEPTH_QUERY);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const rows = [...root.querySelectorAll<HTMLElement>("[data-board-row]")];
    const names = rows.map((row) => row.querySelector<HTMLElement>("[data-board-name]")).filter((el): el is HTMLElement => Boolean(el));
    const head = root.querySelector<HTMLElement>("[data-board-head]");
    const legend = root.querySelector<HTMLElement>("[data-board-legend]");
    const inner = root.querySelector<HTMLElement>("[data-board-inner]");
    const pin = root.querySelector<HTMLElement>("[data-depth-pin]");
    const frags = [...root.querySelectorAll<HTMLElement>("[data-fragment]")];
    const all = [...rows.flatMap((row) => [...row.querySelectorAll<HTMLElement>("[data-bar]")]), ...names, ...frags, head, legend].filter((el): el is HTMLElement => Boolean(el));
    const clear = () => {
      for (const el of all) {
        el.style.transform = "";
        el.style.opacity = "";
      }
    };
    if (!live || !inner || !pin) {
      clear();
      return;
    }
    // The same order of draws as home-E.js, so the picture is the same as in the proef.
    const random = seeded(SEED);
    const r = (a: number, b: number) => a + (b - a) * random();
    const bars: Flight[] = [];
    rows.forEach((row, index) => {
      row.querySelectorAll<HTMLElement>("[data-bar]").forEach((el) =>
        bars.push({ el, x: r(-0.3, 0.3), y: r(-0.26, 0.26), z: r(-700, 60), rx: r(-55, 55), ry: r(-65, 65), rz: r(-22, 22), d: 0.04 + index * 0.07 + r(0, 0.05) }),
      );
    });
    const flights = frags.map((el) => ({ el, rz: r(-6, 6), ry: r(-25, 25), dz: r(-900, -600), dx: r(-60, 60), dy: r(-30, 30) }));
    let frame = 0;
    const draw = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > window.innerHeight + 50) return;
      const run = rect.height - pin.offsetHeight;
      const p = clamp(-rect.top / run / 0.86);
      const width = inner.offsetWidth;
      const height = inner.offsetHeight;
      for (const bar of bars) {
        const k = 1 - easeOut(clamp((p - bar.d) / 0.46));
        bar.el.style.opacity = Math.pow(1 - k, 1.6).toFixed(3);
        bar.el.style.transform =
          k < 0.001
            ? ""
            : `translate3d(${(bar.x * width * k).toFixed(1)}px,${(bar.y * height * k).toFixed(1)}px,${(bar.z * k).toFixed(1)}px) rotateX(${(bar.rx * k).toFixed(2)}deg) rotateY(${(bar.ry * k).toFixed(2)}deg) rotateZ(${(bar.rz * k).toFixed(2)}deg)`;
      }
      const shown = easeOut(clamp((p - 0.38) / 0.4)).toFixed(3);
      for (const name of names) name.style.opacity = shown;
      if (head) head.style.opacity = shown;
      if (legend) legend.style.opacity = easeOut(clamp((p - 0.78) / 0.18)).toFixed(3);
      flights.forEach((flight, index) => {
        const t = easeOut(clamp((p - index * 0.03) / 0.5));
        flight.el.style.opacity = (1 - t).toFixed(3);
        flight.el.style.transform = `translate3d(${(flight.dx * t).toFixed(1)}px,${(flight.dy * t).toFixed(1)}px,${(flight.dz * t).toFixed(1)}px) rotateY(${(flight.ry * t).toFixed(2)}deg) rotateZ(${(flight.rz * (1 - t * 0.5)).toFixed(2)}deg)`;
      });
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      if (frame) cancelAnimationFrame(frame);
      clear();
    };
  }, [live]);

  return (
    <section
      ref={section}
      data-layout="board"
      data-line=""
      data-depth={live ? "live" : "still"}
      className="relative border-t border-border-subtle py-[clamp(4.5rem,9vw,8rem)] depth:h-[270vh] depth:py-0"
    >
      {/* The anchor stands where the board has landed, not at the start where only the notes float. */}
      <div id="planbord" className="absolute top-0 depth:top-[146.2vh]" />
      <div data-depth-pin="" className="depth:sticky depth:top-0 depth:flex depth:h-screen depth:flex-col depth:justify-center depth:overflow-hidden">
        <div className={cx(siteWrap, "w-full")}>
          <div className="relative z-[3] mb-[clamp(2rem,4vw,3.25rem)] max-w-[40rem] depth:mb-[clamp(1.25rem,3vh,2.5rem)]">
            <h2 className={eH2}>{text("site.home.board.title")}</h2>
            <div className={cx(eText, "max-w-[52ch]")}>{text("site.home.board.lead")}</div>
          </div>
          <figure className="m-0 min-w-0">
            <div
              data-tint="lila"
              className={cx(
                "relative rounded-[22px] bg-surface-tint p-[clamp(12px,3vw,32px)] ring-1 ring-inset ring-border-tint",
                "depth:[&_[role=region]]:overflow-visible depth:[&_[data-board-inner]]:[perspective:1300px] depth:[&_[data-board-inner]]:[perspective-origin:50%_35%]",
                "depth:[&_[data-board-row]]:[transform-style:preserve-3d] depth:[&_[data-bar]]:[backface-visibility:hidden] depth:[&_[data-bar]]:will-change-[transform,opacity]",
              )}
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] hidden [perspective:1300px] depth:block">
                {fragments.map((item, index) => (
                  <span
                    key={index}
                    data-fragment={item.kind}
                    style={{ left: `${item.x}%`, top: `${item.y}%` }}
                    className={cx(
                      "absolute px-3 py-2 text-[13.5px] leading-[1.35] whitespace-nowrap text-text-secondary opacity-0 shadow-window will-change-[transform,opacity] [backface-visibility:hidden]",
                      fragment[item.kind],
                    )}
                  >
                    {item.title && <b className="block text-[12.5px] text-text-primary">{item.title}</b>}
                    {item.cell && <i className="rounded-[3px] bg-surface-sunken px-[5px] py-0.5 text-[11px] text-text-muted not-italic">{item.cell}</i>}
                    {item.body}
                  </span>
                ))}
              </div>
              <MiniBoard />
            </div>
            <figcaption className="mt-3 text-[13px] leading-5 text-text-muted">{text("site.home.board.caption")}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
