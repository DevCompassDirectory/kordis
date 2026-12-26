// The address of an own calendar, encrypted before it goes to the database (H6 10, DATABASE 15.8). AES-GCM with
// WebCrypto and a key from CALENDAR_SECRET, a fresh IV of 12 bytes every time. Stored as "v1:<iv>:<ciphertext>" in
// base64, so a later key or method can come next to it. The database never sees the address itself.

export const ADDRESS_VERSION = "v1";
const AAD = new TextEncoder().encode("kordis:calendar-address:v1");

// No return type written: so it is a Uint8Array over an ArrayBuffer for WebCrypto, in Deno and in Node alike.
function fromBase64(value: string) {
  const plain = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(plain.padEnd(Math.ceil(plain.length / 4) * 4, "="));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/**
 * The key from CALENDAR_SECRET: the 32 bytes themselves when the secret is base64 of exactly 32 bytes, otherwise the
 * SHA-256 of the secret. No secret is no key: then nothing is saved and nothing is fetched.
 */
export async function calendarKey(secret: string | null | undefined): Promise<CryptoKey | null> {
  const value = (secret ?? "").trim();
  if (!value) return null;
  let decoded: ReturnType<typeof fromBase64> | null = null;
  try {
    decoded = fromBase64(value);
  } catch {
    decoded = null;
  }
  const raw = decoded && decoded.length === 32 ? decoded : new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function encryptAddress(key: CryptoKey, address: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: AAD }, key, new TextEncoder().encode(address));
  return `${ADDRESS_VERSION}:${toBase64(iv)}:${toBase64(new Uint8Array(sealed))}`;
}

/** The address back. Throws when the string is not ours, was changed, or was made with another key. */
export async function decryptAddress(key: CryptoKey, stored: string): Promise<string> {
  const [version, iv, sealed, rest] = stored.split(":");
  if (version !== ADDRESS_VERSION || !iv || !sealed || rest !== undefined) throw new Error("calendar address: unknown form");
  const ivBytes = fromBase64(iv);
  if (ivBytes.length !== 12) throw new Error("calendar address: unknown form");
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: ivBytes, additionalData: AAD },
    key,
    fromBase64(sealed),
  );
  return new TextDecoder().decode(plain);
}
