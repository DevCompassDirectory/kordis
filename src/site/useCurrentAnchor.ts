import { useEffect, useState } from "react";

/**
 * The anchor of the block that crosses the middle of the screen, of the given anchors in the order
 * of the page, or null before any does. For a bar or a table of contents that shows where you are.
 */
export function useCurrentAnchor(anchors: readonly string[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  const key = anchors.join(" ");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const ids = key.split(" ");
    const blocks = ids.map((id) => document.getElementById(id)).filter((node): node is HTMLElement => node !== null);
    // Entries only report what changed, so keep the state of every block and take the first one in
    // the order of the page that is in the middle of the screen.
    const inMiddle = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => inMiddle.set(entry.target.id, entry.isIntersecting));
        // Between two blocks, or after a jump, none is in the middle: then the last one that starts above it.
        const first =
          ids.find((id) => inMiddle.get(id)) ??
          [...blocks].reverse().find((block) => block.getBoundingClientRect().top < window.innerHeight / 2)?.id;
        if (first) setCurrent(first);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    blocks.forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, [key]);
  return current;
}
