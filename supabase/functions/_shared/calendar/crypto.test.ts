import { describe, expect, it } from "vitest";
import { calendarKey, decryptAddress, encryptAddress } from "./crypto.ts";

const SECRET = btoa(String.fromCharCode(...Array.from({ length: 32 }, (_, i) => i * 7)));
const OTHER = btoa(String.fromCharCode(...Array.from({ length: 32 }, (_, i) => 255 - i)));
const ADDRESS = "https://p52-caldav.icloud.com/published/2/MTIzNDU2Nzg5MDEyMzQ1Njc4OTA";

describe("the address encrypted", () => {
  it("comes back the same, and is never the address in plain text", async () => {
    const key = await calendarKey(SECRET);
    if (!key) throw new Error("no key");
    const stored = await encryptAddress(key, ADDRESS);
    expect(stored).toMatch(/^v1:[A-Za-z0-9+/=]+:[A-Za-z0-9+/=]+$/);
    expect(stored).not.toContain("icloud");
    expect(stored.length).toBeLessThanOrEqual(8192);
    expect(await decryptAddress(key, stored)).toBe(ADDRESS);
  });

  it("gives another string every time, from a fresh IV", async () => {
    const key = await calendarKey(SECRET);
    if (!key) throw new Error("no key");
    expect(await encryptAddress(key, ADDRESS)).not.toBe(await encryptAddress(key, ADDRESS));
  });

  it("a changed string does not open", async () => {
    const key = await calendarKey(SECRET);
    if (!key) throw new Error("no key");
    const stored = await encryptAddress(key, ADDRESS);
    const [v, iv, sealed] = stored.split(":") as [string, string, string];
    const flipped = sealed.slice(0, 4) + (sealed[4] === "A" ? "B" : "A") + sealed.slice(5);
    await expect(decryptAddress(key, `${v}:${iv}:${flipped}`)).rejects.toThrow();
    await expect(decryptAddress(key, `v2:${iv}:${sealed}`)).rejects.toThrow();
    await expect(decryptAddress(key, "nonsense")).rejects.toThrow();
  });

  it("another key does not open it", async () => {
    const key = await calendarKey(SECRET);
    const other = await calendarKey(OTHER);
    if (!key || !other) throw new Error("no key");
    await expect(decryptAddress(other, await encryptAddress(key, ADDRESS))).rejects.toThrow();
  });

  it("no secret is no key; a secret that is not 32 bytes still gives one", async () => {
    expect(await calendarKey(undefined)).toBeNull();
    expect(await calendarKey("  ")).toBeNull();
    const key = await calendarKey("een geheim dat geen base64 van 32 bytes is");
    if (!key) throw new Error("no key");
    expect(await decryptAddress(key, await encryptAddress(key, ADDRESS))).toBe(ADDRESS);
  });
});
