import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False while the page is built in advance and while it hydrates, true after. For what depends on the
 * address in the browser, such as ?onderwerp=, so the built page and its hydration stay the same.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
