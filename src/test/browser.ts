// Stand-ins for what happy-dom does not have, or does not do on its own.
import { vi } from "vitest";

/** Says whether the visitor asked for less motion. */
export function stubReducedMotion(reduced: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    // A test runs as a wide screen: a min-width query matches.
    matches: query.includes("prefers-reduced-motion") ? reduced : query.includes("min-width"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

/** An IntersectionObserver that reports nothing until `enterAll` is called. */
export function stubIntersection() {
  const observers: Array<{ callback: IntersectionObserverCallback; elements: Element[] }> = [];
  class Observer {
    private entry: { callback: IntersectionObserverCallback; elements: Element[] };
    constructor(callback: IntersectionObserverCallback) {
      this.entry = { callback, elements: [] };
      observers.push(this.entry);
    }
    observe(element: Element) {
      this.entry.elements.push(element);
    }
    disconnect() {
      this.entry.elements = [];
    }
    unobserve() {}
    takeRecords() {
      return [];
    }
  }
  vi.stubGlobal("IntersectionObserver", Observer);
  return {
    enterAll() {
      for (const observer of observers) {
        const entries = observer.elements.map((target) => ({ isIntersecting: true, target }) as IntersectionObserverEntry);
        if (entries.length > 0) observer.callback(entries, {} as IntersectionObserver);
      }
    },
  };
}

/**
 * Answers every media query with this function, for a query that asks for motion and for less of it
 * at once, as the tour of Home does (O.17). stubReducedMotion reads such a query as asking for less.
 */
export function stubMedia(matches: (query: string) => boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matches(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}
