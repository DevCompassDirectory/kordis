import { type ReactNode, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { rememberReturn } from "~/core/auth/returnTo";
import { useSession } from "~/core/auth/session";
import { href } from "~/core/routing/paths";

/**
 * There is a session (COMPONENTS 6.5). Without one: to Inloggen, and afterwards back to this page. A
 * session that ended while you were here says so on Inloggen (auth.login.expired).
 */
export function RequireSession({ loading, children }: { loading: ReactNode; children: ReactNode }) {
  const session = useSession();
  const location = useLocation();
  // Remembered while this page is open: a session that ends here has expired.
  const [wasSignedIn, setWasSignedIn] = useState(false);
  if (session.status === "signed_in" && !wasSignedIn) setWasSignedIn(true);

  if (session.status === "loading") return <>{loading}</>;
  if (session.status === "signed_out") {
    rememberReturn(`${location.pathname}${location.search}`);
    return <Navigate to={href("login")} replace state={wasSignedIn ? { expired: true } : null} />;
  }
  return <>{children}</>;
}
