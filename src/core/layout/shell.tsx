import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** Where the browser keeps a collapsed menu (O.38), as the table on the cookie page says. */
export const railKey = "kordis-rail";

function readCollapsed(): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(railKey) === "collapsed";
  } catch {
    return false;
  }
}

/**
 * What the parts of the shell share (D.5, ARCHITECTUUR 3.114): the title the page sets, for the path in
 * the top bar, and whether the menu is open on a phone.
 */
interface ShellState {
  title: string | null;
  setTitle: (title: string | null) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  /** The menu from 960 pixels: 232 wide, or 64 with only the icons. Kept in the browser. */
  collapsed: boolean;
  toggleCollapsed: () => void;
}

const ShellContext = createContext<ShellState | null>(null);

export function ShellProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const toggleCollapsed = useCallback(() => {
    setCollapsed((was) => {
      const next = !was;
      try {
        if (next) window.localStorage.setItem(railKey, "collapsed");
        else window.localStorage.removeItem(railKey);
      } catch {
        // Without storage the choice holds until the page reloads.
      }
      return next;
    });
  }, []);
  const value = useMemo(() => ({ title, setTitle, menuOpen, setMenuOpen, collapsed, toggleCollapsed }), [title, menuOpen, collapsed, toggleCollapsed]);
  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

/** The shell around this page, or null outside one, such as in a test of a single page. */
export function useShell(): ShellState | null {
  return useContext(ShellContext);
}

/** Puts the title of the page in the path of the top bar, and takes it out when the page goes. */
export function usePageTitle(title: string | null): void {
  const shell = useShell();
  const setTitle = shell?.setTitle;
  useEffect(() => {
    if (!setTitle) return;
    setTitle(title);
    return () => setTitle(null);
  }, [setTitle, title]);
}
