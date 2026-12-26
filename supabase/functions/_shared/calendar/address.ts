// The address of an own calendar, checked before Kordis fetches it (H6 10): only https (webcal becomes https), no
// name and password in it, no address in an own network, no other port, at most 2048 characters. Kordis's own
// agendalink is refused with its own code. The address itself is never logged and never in an answer.

/** What can go wrong with fetching, as calendar_sources.error_code knows it (0070). */
export type FetchError = "invalid" | "not_found" | "address" | "too_large" | "timeout";
/** On adding also: the address is Kordis's own agendalink. */
export type AddressError = FetchError | "own";
export type Provider = "icloud" | "google" | "outlook" | "other";

export const MAX_ADDRESS_LENGTH = 2048;

/** Where Kordis's own agendalink lives: the origins of the functions and the site, and the path of ical-feed. */
export interface OwnFeed {
  origins: string[];
  path: string;
}

/** The addresses a host name stands for. */
export type Resolve = (host: string) => Promise<string[]>;

const localNames = /(^|\.)(localhost|local|localdomain|internal|intranet|lan|home|corp|home\.arpa)$/i;

function ipv4Parts(ip: string): number[] | null {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (!match) return null;
  const parts = match.slice(1).map(Number);
  return parts.every((n) => n <= 255) ? parts : null;
}

function privateIpv4([a, b]: number[]): boolean {
  if (a === undefined || b === undefined) return true;
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

/** True for an address in an own network, the machine itself, link-local, multicast or reserved. */
export function isPrivateIp(value: string): boolean {
  const ip = value.trim().replace(/^\[|\]$/g, "").toLowerCase();
  const v4 = ipv4Parts(ip);
  if (v4) return privateIpv4(v4);
  if (!ip.includes(":")) return true;
  if (ip === "::" || ip === "::1") return true;
  const mapped = /^(?:0{0,4}:){0,5}(?:0{0,4}:)?ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(ip) ?? /^::(\d+\.\d+\.\d+\.\d+)$/.exec(ip);
  if (mapped?.[1]) {
    const parts = ipv4Parts(mapped[1]);
    return parts ? privateIpv4(parts) : true;
  }
  const hexMapped = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(ip);
  if (hexMapped?.[1] && hexMapped[2]) {
    const high = parseInt(hexMapped[1], 16);
    const low = parseInt(hexMapped[2], 16);
    return privateIpv4([high >> 8, high & 255, low >> 8, low & 255]);
  }
  const first = parseInt(ip.split(":")[0] || "0", 16);
  return (
    (first & 0xfe00) === 0xfc00 || // unique local fc00::/7
    (first & 0xffc0) === 0xfe80 || // link-local fe80::/10
    (first & 0xff00) === 0xff00 || // multicast
    ip.startsWith("64:ff9b:") || // the IPv4 bridge
    ip.startsWith("2001:db8:") ||
    first === 0
  );
}

function isIpLiteral(host: string): boolean {
  return host.startsWith("[") || host.includes(":") || /^[\d.]+$/.test(host);
}

/** The checks that need no network: https, no credentials, no port, no IP and no name of an own network. */
export function addressError(url: URL): AddressError | null {
  if (url.protocol !== "https:") return "address";
  if (url.username || url.password) return "address";
  if (url.port !== "") return "address";
  const host = url.hostname.replace(/\.$/, "").toLowerCase();
  if (!host || isIpLiteral(host)) return "address";
  if (!host.includes(".") || localNames.test(host)) return "address";
  if (url.href.length > MAX_ADDRESS_LENGTH) return "address";
  return null;
}

/** Kordis's own agendalink: on the origin of the functions or the site, under the path of ical-feed. */
export function isOwnFeed(url: URL, own: OwnFeed | null | undefined): boolean {
  const path = url.pathname.toLowerCase();
  if (/\.supabase\.co$/i.test(url.hostname) && path.includes("/functions/v1/ical-feed")) return true;
  if (!own) return false;
  const origins = own.origins.map((origin) => {
    try {
      return new URL(origin).origin.toLowerCase();
    } catch {
      return "";
    }
  });
  return origins.includes(url.origin.toLowerCase()) && path.includes(own.path.toLowerCase().replace(/\/$/, ""));
}

/**
 * The address as Kordis fetches it: trimmed, webcal:// or webcals:// as https://, and checked. An address that is not
 * an address at all is invalid; one Kordis may not fetch is address; the own agendalink is own.
 */
export function normaliseAddress(raw: string, own?: OwnFeed | null): { url: URL } | { error: AddressError } {
  const value = raw.trim();
  if (!value) return { error: "invalid" };
  if (value.length > MAX_ADDRESS_LENGTH) return { error: "address" };
  const rewritten = value.replace(/^webcals?:\/\//i, "https://");
  let url: URL;
  try {
    url = new URL(rewritten);
  } catch {
    return { error: "invalid" };
  }
  if (!/^https?:$/.test(url.protocol)) return { error: url.protocol === "http:" ? "address" : "invalid" };
  if (isOwnFeed(url, own)) return { error: "own" };
  const error = addressError(url);
  return error ? { error } : { url };
}

/**
 * The checks with the network: the name must exist and none of its addresses may be in an own network. Without a
 * resolver (outside Deno) only the checks without network count. Failing to resolve is address.
 */
export async function checkAddress(url: URL, resolve: Resolve | null): Promise<AddressError | null> {
  const error = addressError(url);
  if (error) return error;
  if (!resolve) return null;
  let ips: string[];
  try {
    ips = await resolve(url.hostname.replace(/\.$/, ""));
  } catch {
    return "address";
  }
  if (ips.length === 0 || ips.some(isPrivateIp)) return "address";
  return null;
}

/** The service the address comes from, for the list on H6. Only a guess from the host. */
export function providerOf(url: URL): Provider {
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const under = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  if (under("icloud.com")) return "icloud";
  if (under("google.com") && url.pathname.toLowerCase().includes("/calendar")) return "google";
  if (under("outlook.live.com") || under("office365.com") || under("outlook.office.com") || under("outlook.com")) return "outlook";
  return "other";
}

/**
 * The resolver of Deno (A and AAAA), or null outside Deno. A name with no address at all throws, which the check
 * counts as address.
 */
export function denoResolver(): Resolve | null {
  type ResolveDns = (host: string, type: "A" | "AAAA") => Promise<string[]>;
  const deno = (globalThis as unknown as { Deno?: { resolveDns?: ResolveDns } }).Deno;
  const resolveDns = deno?.resolveDns;
  if (typeof resolveDns !== "function") return null;
  return async (host) => {
    const answers = await Promise.allSettled([resolveDns(host, "A"), resolveDns(host, "AAAA")]);
    const ips = answers.flatMap((a) => (a.status === "fulfilled" ? a.value : []));
    if (ips.length === 0) throw new Error("calendar host: no address");
    return ips;
  };
}
