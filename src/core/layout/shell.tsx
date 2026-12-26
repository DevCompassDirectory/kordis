import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";

/**
 * What the parts of the shell share (D.5, ARCHITECTUUR 3.114): the title the page sets, for the path in
 * the top bar, and whether the menu is open on a phone.
 */
interface ShellState {
  title: string | null;
  setTitle: (title: string | null) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

const ShellContext = createContext<ShellState | null>(null);

export function ShellProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const value = useMemo(() => ({ title, setTitle, menuOpen, setMenuOpen }), [title, menuOpen]);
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
