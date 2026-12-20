import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useSession } from "~/core/auth/session";
import { startFor } from "~/core/auth/signIn";

/** Already logged in: on to the start (C2 5, C3). Gives whether someone is logged in. */
export function useSignedInRedirect(enabled = true): boolean {
  const navigate = useNavigate();
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  useEffect(() => {
    if (!enabled || !userId) return;
    let cancelled = false;
    void startFor(userId).then((to) => {
      if (!cancelled) void navigate(to, { replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, userId, navigate]);
  return userId !== null;
}
