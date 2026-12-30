import { useSyncExternalStore } from "react";
import { useText } from "~/core/i18n/useText";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** True while the browser says there is no connection. On the server and before hydration: online. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
}

/**
 * No connection is a message of its own (I01-I03 5): a narrow bar that says it, and goes away when the connection
 * is back. Not an error page. In the app it stands right under the top bar of 56 (O.39), never over it.
 */
export function OfflineBar() {
  const online = useOnline();
  const text = useText();
  if (online) return null;
  return (
    <div
      role="status"
      data-offline
      className="sticky top-14 z-10 border-b border-border-subtle bg-surface-sunken px-4 py-2 text-center text-[13.5px] leading-5 text-text-primary"
    >
      {text("common.state.offline")}
    </div>
  );
}
