import { type RefObject, useEffect, useState } from "react";
import { useInView, useMediaQuery, useReducedMotion } from "~/site/motion";
import { STORY_QUERY, clamp } from "./storyMotion";

/**
 * A part with data-seq that plays once when it comes into view (f-seq in home-F): "waiting" until then,
 * "shown" after. With less motion, and before JavaScript runs, it is "shown" from the start.
 */
export function useSeq(ref: RefObject<Element | null>): "waiting" | "shown" {
  const reduced = useReducedMotion();
  const inView = useInView(ref, 0.2);
  return !reduced && !inView ? "waiting" : "shown";
}

/** How far the visitor scrolled through an element that is taller than the screen, from 0 to 1. */
export function scrollShare(run: Element, pinHeight: number): number {
  const rect = run.getBoundingClientRect();
  return clamp(-rect.top / Math.max(1, rect.height - pinHeight));
}

/**
 * A scroll story (f-sc in home-F): on a large screen with motion the content stays in view while you scroll
 * through a tall run, and p follows the scroll. Only when the content fits in the screen: otherwise, and with
 * less motion, it stands still (live is false) and p is 1.
 */
export function useScrollStory(run: RefObject<HTMLElement | null>, content: RefObject<HTMLElement | null>) {
  const can = useMediaQuery(STORY_QUERY);
  const [fits, setFits] = useState(true);
  const [p, setP] = useState(1);
  const live = can && fits;

  // Measured only while it follows the scroll: standing still the story is taller, with a screen under each
  // role. A new size of the screen tries again.
  useEffect(() => {
    if (!can) return;
    const retry = () => setFits(true);
    window.addEventListener("resize", retry);
    return () => window.removeEventListener("resize", retry);
  }, [can]);
  useEffect(() => {
    if (!live) return;
    // The header of the site does not stay in view (B.4), so the whole screen is there for the story.
    const frame = requestAnimationFrame(() => {
      const box = content.current;
      if (box && box.offsetHeight > window.innerHeight - 16) setFits(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [live, content]);

  useEffect(() => {
    if (!live) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = run.current;
      if (element) setP(scrollShare(element, window.innerHeight));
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
  }, [live, run, content]);

  return { live, p: live ? p : 1 };
}

/**
 * A share from 0 to 1 that follows the scroll while an element comes into the screen (the tilt of the window
 * in the opening). It stays 1 with less motion.
 */
export function useEntryShare(ref: RefObject<Element | null>, enabled: boolean): number {
  const [p, setP] = useState(1);
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = ref.current;
      if (!element) return;
      const vh = window.innerHeight;
      setP(clamp((vh - element.getBoundingClientRect().top) / (vh * 0.75)));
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
  }, [enabled, ref]);
  return enabled ? p : 1;
}
