// Whether a session of Supabase is kept in this browser (ARCHITECTUUR 3.37). Only a hint, for the button
// on a system page: to your start, or to Home. It reads the storage and never loads the client, so the
// site stays light. Security never depends on it.

export function hasStoredSession(): boolean {
  try {
    if (typeof window === "undefined") return false;
    for (let i = 0; i < window.localStorage.length; i++) {
      if (/^sb-[a-z0-9]+-auth-token$/.test(window.localStorage.key(i) ?? "")) return true;
    }
  } catch {
    // Storage can be closed: then nobody counts as signed in here.
  }
  return false;
}
