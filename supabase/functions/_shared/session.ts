// The caller of a function, from the token of his session (DATABASE 12.1). Supabase checks the token;
// the function then checks the right itself. No token, or one Supabase does not know, is no caller.

export interface SessionUser {
  id: string;
  email: string;
}

export type GetUser = (authorization: string | null) => Promise<SessionUser | null>;

/** The bearer token of a request, or null. */
export function bearer(authorization: string | null): string | null {
  const match = /^Bearer\s+(\S+)$/i.exec(authorization ?? "");
  return match ? match[1]! : null;
}

export function sessionUser(url: string, apikey: string, doFetch: typeof fetch = fetch): GetUser {
  return async (authorization) => {
    const token = bearer(authorization);
    if (!token || token === apikey) return null;
    const response = await doFetch(`${url}/auth/v1/user`, { headers: { apikey, Authorization: `Bearer ${token}` } });
    if (!response.ok) return null;
    const body = (await response.json().catch(() => ({}))) as { id?: string; email?: string };
    return body.id && body.email ? { id: body.id, email: body.email.toLowerCase() } : null;
  };
}
