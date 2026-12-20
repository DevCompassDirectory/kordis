// The token in a link (DATABASE 3.5). The mail carries the token; the database keeps only its
// sha-256 hash, so a token can never be read back from a row.
import { sha256 } from "./rateLimit.ts";

/** 32 random bytes as base64url: 43 characters, safe in a path. */
export function newToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export const tokenHash = sha256;
