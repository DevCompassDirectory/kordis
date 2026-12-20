// Who is signed in (ARCHITECTUUR 3.36). One store for the whole app, fed by Supabase, so a session that
// ends in another tab or expires counts everywhere at once. The site never imports this file (eslint).
import { useCallback, useSyncExternalStore } from "react";
import { callFunction, type FunctionResult } from "~/core/data/callFunction";
import { getSupabase, type KordisClient } from "~/core/data/supabase";

export type Session =
  | { status: "loading" }
  | { status: "signed_out" }
  | { status: "signed_in"; userId: string; email: string | null };

const loading: Session = { status: "loading" };
const signedOut: Session = { status: "signed_out" };

let current: Session = loading;
let started: KordisClient | null | undefined;
let stop: (() => void) | null = null;
const listeners = new Set<() => void>();

function set(next: Session) {
  const same =
    next.status === current.status &&
    (next.status !== "signed_in" || (current.status === "signed_in" && next.userId === current.userId && next.email === current.email));
  if (same) return;
  current = next;
  for (const listener of listeners) listener();
}

function fromUser(user: { id: string; email?: string | null } | null | undefined): Session {
  return user ? { status: "signed_in", userId: user.id, email: user.email ?? null } : signedOut;
}

/** Start listening to the client, once. Without a client (no settings) nobody is signed in. */
function start() {
  const client = getSupabase();
  if (started === client) return;
  stop?.();
  started = client;
  if (!client) {
    set(signedOut);
    return;
  }
  void client.auth.getSession().then(({ data }) => set(fromUser(data.session?.user)));
  const { data } = client.auth.onAuthStateChange((_event, session) => set(fromUser(session?.user)));
  stop = () => data.subscription.unsubscribe();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

export function useSession(): Session {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => loading,
  );
}

export async function signOut(): Promise<void> {
  await getSupabase()?.auth.signOut();
}

/** The fresh token of the session, or null. Supabase renews it first when it is about to expire. */
export async function accessToken(): Promise<string | null> {
  const client = getSupabase();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? null;
}

/** callFunction with the session of whoever is signed in. */
export function useCallFunction() {
  return useCallback(async <T = unknown>(name: string, body: unknown): Promise<FunctionResult<T>> => {
    return callFunction<T>(name, body, { accessToken: await accessToken() });
  }, []);
}

/** For a test: forget the store, so the next subscriber starts again with the client of that test. */
export function resetSessionForTest(): void {
  stop?.();
  stop = null;
  started = undefined;
  current = loading;
  listeners.clear();
}
