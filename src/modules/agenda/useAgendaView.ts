// The choice of view and of what to show, remembered in the browser (G1 4). On a phone the list always opens,
// also when you chose the month or the week before (Pascal, 01-01, ARCHITECTUUR 3.206); switching after that is
// remembered for a larger screen.
import { useState } from "react";
import { type Show, type View, views } from "~/modules/agenda/agenda";

export const viewKey = "kordis-agenda-view";
export const showKey = "kordis-agenda-show";
/** Below this width the screen counts as a phone, as for the list rows (KORDIS-DESIGN 4.7). */
export const phoneQuery = "(max-width: 699px)";

const shows: Show[] = ["jobs", "projects", "both"];

function stored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function remember(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Without storage the choice holds for this visit only.
  }
}

const isPhone = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(phoneQuery).matches;

/** The view to open with: the list on a phone, else the one you chose before, else the month. */
export function initialView(remembered: string | null, phone: boolean): View {
  if (phone) return "list";
  return views.includes(remembered as View) ? (remembered as View) : "month";
}

export function useAgendaView(): [View, (view: View) => void] {
  const [view, setView] = useState<View>(() =>
    initialView(stored(viewKey), isPhone()),
  );
  return [
    view,
    (next) => {
      remember(viewKey, next);
      setView(next);
    },
  ];
}

export function useAgendaShow(): [Show, (show: Show) => void] {
  const [show, setShow] = useState<Show>(() => {
    const value = stored(showKey);
    return shows.includes(value as Show) ? (value as Show) : "both";
  });
  return [
    show,
    (next) => {
      remember(showKey, next);
      setShow(next);
    },
  ];
}
