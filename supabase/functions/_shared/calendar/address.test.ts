import { describe, expect, it } from "vitest";
import { checkAddress, isPrivateIp, MAX_ADDRESS_LENGTH, normaliseAddress, type OwnFeed, providerOf } from "./address.ts";

const OWN: OwnFeed = { origins: ["https://abcd.supabase.co", "https://kordis-iota.vercel.app"], path: "/functions/v1/ical-feed" };

function url(raw: string): URL {
  const result = normaliseAddress(raw, OWN);
  if ("error" in result) throw new Error(result.error);
  return result.url;
}

const error = (raw: string) => {
  const result = normaliseAddress(raw, OWN);
  return "error" in result ? result.error : null;
};

describe("normaliseAddress", () => {
  it("makes webcal https and trims", () => {
    expect(url("  webcal://p52-caldav.icloud.com/published/2/abc  ").href).toBe("https://p52-caldav.icloud.com/published/2/abc");
    expect(url("webcals://calendar.example.nl/a.ics").protocol).toBe("https:");
    expect(url("https://calendar.google.com/calendar/ical/x%40gmail.com/private-abc/basic.ics").hostname).toBe("calendar.google.com");
  });

  it("refuses what is not https, credentials, a port, an IP and names of an own network", () => {
    expect(error("http://calendar.example.nl/a.ics")).toBe("address");
    expect(error("ftp://calendar.example.nl/a.ics")).toBe("invalid");
    expect(error("https://jan:geheim@calendar.example.nl/a.ics")).toBe("address");
    expect(error("https://calendar.example.nl:8443/a.ics")).toBe("address");
    expect(error("https://127.0.0.1/a.ics")).toBe("address");
    expect(error("https://10.0.0.5/a.ics")).toBe("address");
    expect(error("https://[::1]/a.ics")).toBe("address");
    expect(error("https://0x7f.1/a.ics")).toBe("address");
    expect(error("https://localhost/a.ics")).toBe("address");
    expect(error("https://nas.local/a.ics")).toBe("address");
    expect(error("https://intranet/a.ics")).toBe("address");
    expect(error(`https://calendar.example.nl/${"a".repeat(MAX_ADDRESS_LENGTH)}`)).toBe("address");
  });

  it("keeps the standard port of https", () => {
    expect(url("https://calendar.example.nl:443/a.ics").port).toBe("");
  });

  it("an address that is no address is invalid", () => {
    expect(error("")).toBe("invalid");
    expect(error("mijn agenda")).toBe("invalid");
  });

  it("knows Kordis's own agendalink", () => {
    expect(error("https://abcd.supabase.co/functions/v1/ical-feed/agenda-token-0123456789abcdefghij.ics")).toBe("own");
    expect(error("webcal://abcd.supabase.co/functions/v1/ical-feed/agenda-token-0123456789abcdefghij.ics")).toBe("own");
    expect(error("https://other.supabase.co/functions/v1/ical-feed/x.ics")).toBe("own");
    expect(error("https://kordis-iota.vercel.app/functions/v1/ical-feed/x.ics")).toBe("own");
    expect(error("https://abcd.supabase.co/storage/v1/object/public/a.ics")).toBe(null);
  });
});

describe("isPrivateIp", () => {
  it("knows the own networks, the machine itself and link-local", () => {
    for (const ip of ["10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "127.0.0.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "::", "fd00::1", "fe80::1", "::ffff:10.0.0.1", "::ffff:7f00:1"]) {
      expect(isPrivateIp(ip), ip).toBe(true);
    }
    for (const ip of ["17.253.144.10", "142.250.74.110", "172.32.0.1", "2a00:1450:400e:80f::200e", "2603:1026::1"]) {
      expect(isPrivateIp(ip), ip).toBe(false);
    }
  });
});

describe("checkAddress", () => {
  const target = new URL("https://calendar.example.nl/a.ics");

  it("without a resolver only the checks without network", async () => {
    expect(await checkAddress(target, null)).toBeNull();
    expect(await checkAddress(new URL("http://calendar.example.nl/a.ics"), null)).toBe("address");
  });

  it("refuses a name that leads into an own network, or does not exist", async () => {
    expect(await checkAddress(target, async () => ["93.184.216.34"])).toBeNull();
    expect(await checkAddress(target, async () => ["93.184.216.34", "10.0.0.1"])).toBe("address");
    expect(await checkAddress(target, async () => [])).toBe("address");
    expect(
      await checkAddress(target, async () => {
        throw new Error("NXDOMAIN");
      }),
    ).toBe("address");
  });
});

describe("providerOf", () => {
  it("guesses the service from the host", () => {
    expect(providerOf(url("webcal://p52-caldav.icloud.com/published/2/abc"))).toBe("icloud");
    expect(providerOf(url("https://calendar.google.com/calendar/ical/x/basic.ics"))).toBe("google");
    expect(providerOf(url("https://outlook.live.com/owa/calendar/x/calendar.ics"))).toBe("outlook");
    expect(providerOf(url("https://outlook.office365.com/owa/calendar/x/reachcalendar.ics"))).toBe("outlook");
    expect(providerOf(url("https://www.google.com/maps/a.ics"))).toBe("other");
    expect(providerOf(url("https://agenda.example.nl/a.ics"))).toBe("other");
  });
});
