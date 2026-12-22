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
  // Another client (only in tests) starts from loading, not from what the one before it said.
  if (started !== undefined) current = loading;
  started = client;
  if (!client) {
    set(signedOut);
    return;
  }
  // An answer of a client that is no longer the one (only in tests) arrives late and says nothing.
  void client.auth.getSession().then(({ data }) => {
    if (started === client) set(fromUser(data.session?.user));
  });
  const { data } = client.auth.onAuthStateChange((_event, session) => {
    if (started === client) set(fromUser(session?.user));
  });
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
    // What the store knows holds for the client it listens to. Another client (only in tests) is not
    // started yet: until it is, nobody is known.
    () => (started === undefined || started === getSupabase() ? current : loading),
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

/**
 * callFunction with the session of whoever is signed in. When the call fails, Supabase is asked whether
 * the session still exists: one that was ended elsewhere (Uitloggen op alle apparaten, a new password) is
 * then removed here too, and the app goes to Inloggen instead of showing a page that can do nothing.
 */
export async function callWithSession<T = unknown>(name: string, body: unknown): Promise<FunctionResult<T>> {
  const token = await accessToken();
  const result = await callFunction<T>(name, body, { accessToken: token });
  if (!result.ok && token) await confirmSession();
  return result;
}

/** getUser asks Supabase itself, and drops a session that no longer exists there (SIGNED_OUT). */
async function confirmSession(): Promise<void> {
  try {
    await getSupabase()?.auth.getUser();
  } catch {
    // Offline or no answer: the session stays, the page shows its own error.
  }
}

/** callWithSession as a hook. */
export function useCallFunction() {
  return useCallback(<T = unknown>(name: string, body: unknown): Promise<FunctionResult<T>> => callWithSession<T>(name, body), []);
}

/** For a test: forget the store, so the next subscriber starts again with the client of that test. */
export function resetSessionForTest(): void {
  stop?.();
  stop = null;
  started = undefined;
  current = loading;
  listeners.clear();
}
