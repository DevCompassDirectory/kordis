import { describe, expect, it } from "vitest";
import { fetchCalendar, looksLikeCalendar } from "./fetch.ts";

const START = new URL("https://calendar.example.nl/a.ics");
const ICS = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nEND:VCALENDAR\r\n";
const publicDns = async () => ["93.184.216.34"];

function fakeFetch(answers: Record<string, () => Response | Promise<Response>>) {
  const asked: { url: string; init?: RequestInit }[] = [];
  const doFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const href = String(input);
    asked.push({ url: href, init });
    const answer = answers[href];
    if (!answer) throw new TypeError("network");
    return answer();
  }) as typeof fetch;
  return { doFetch, asked };
}

describe("fetchCalendar", () => {
  it("gives the text of a calendar, without following redirects by itself", async () => {
    const { doFetch, asked } = fakeFetch({ [START.href]: () => new Response(`\uFEFF${ICS}`) });
    expect(await fetchCalendar(START, { fetch: doFetch, resolve: publicDns })).toEqual({ text: ICS });
    expect(asked[0]?.init?.redirect).toBe("manual");
  });

  it("follows at most three redirects, each one checked again", async () => {
    const hop = (to: string) => () => new Response(null, { status: 302, headers: { location: to } });
    const good = fakeFetch({
      [START.href]: hop("/b.ics"),
      "https://calendar.example.nl/b.ics": hop("https://cdn.example.nl/c.ics"),
      "https://cdn.example.nl/c.ics": () => new Response(ICS),
    });
    expect(await fetchCalendar(START, { fetch: good.doFetch, resolve: publicDns })).toEqual({ text: ICS });

    const loop = fakeFetch({ [START.href]: hop(START.href) });
    expect(await fetchCalendar(START, { fetch: loop.doFetch, resolve: publicDns })).toEqual({ error: "address" });
    expect(loop.asked).toHaveLength(4);

    const toHttp = fakeFetch({ [START.href]: hop("http://calendar.example.nl/a.ics") });
    expect(await fetchCalendar(START, { fetch: toHttp.doFetch, resolve: publicDns })).toEqual({ error: "address" });

    const inside = fakeFetch({ [START.href]: hop("https://intern.example.nl/a.ics") });
    const resolve = async (host: string) => (host === "intern.example.nl" ? ["192.168.1.10"] : ["93.184.216.34"]);
    expect(await fetchCalendar(START, { fetch: inside.doFetch, resolve })).toEqual({ error: "address" });
    expect(inside.asked).toHaveLength(1);
  });

  it("never fetches an address that leads into an own network", async () => {
    const { doFetch, asked } = fakeFetch({ [START.href]: () => new Response(ICS) });
    expect(await fetchCalendar(START, { fetch: doFetch, resolve: async () => ["127.0.0.1"] })).toEqual({ error: "address" });
    expect(asked).toHaveLength(0);
  });

  it("404, 403 and 410 are not_found; another error too; 504 is timeout", async () => {
    for (const status of [401, 403, 404, 410, 500]) {
      const { doFetch } = fakeFetch({ [START.href]: () => new Response("nee", { status }) });
      expect(await fetchCalendar(START, { fetch: doFetch, resolve: publicDns }), String(status)).toEqual({ error: "not_found" });
    }
    const slow = fakeFetch({ [START.href]: () => new Response("", { status: 504 }) });
    expect(await fetchCalendar(START, { fetch: slow.doFetch, resolve: publicDns })).toEqual({ error: "timeout" });
    const down = fakeFetch({});
    expect(await fetchCalendar(START, { fetch: down.doFetch, resolve: publicDns })).toEqual({ error: "not_found" });
  });

  it("what is not a calendar is invalid", async () => {
    const { doFetch } = fakeFetch({ [START.href]: () => new Response("<html>Inloggen</html>") });
    expect(await fetchCalendar(START, { fetch: doFetch, resolve: publicDns })).toEqual({ error: "invalid" });
  });

  it("more than the limit is too_large, by its length or while reading", async () => {
    const said = fakeFetch({ [START.href]: () => new Response(ICS, { headers: { "content-length": "999999999" } }) });
    expect(await fetchCalendar(START, { fetch: said.doFetch, resolve: publicDns })).toEqual({ error: "too_large" });

    let pulled = 0;
    const endless = () =>
      new Response(
        new ReadableStream<Uint8Array>({
          pull(controller) {
            pulled++;
            controller.enqueue(new TextEncoder().encode(pulled === 1 ? ICS : "X".repeat(1024)));
          },
        }),
      );
    const streamed = fakeFetch({ [START.href]: endless });
    expect(await fetchCalendar(START, { fetch: streamed.doFetch, resolve: publicDns, maxBytes: 10_000 })).toEqual({ error: "too_large" });
    expect(pulled).toBeLessThan(20);
  });

  it("too slow is timeout, also when the body never ends", async () => {
    const hanging = (async (_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_, reject) => init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))))) as typeof fetch;
    expect(await fetchCalendar(START, { fetch: hanging, resolve: publicDns, timeoutMs: 20 })).toEqual({ error: "timeout" });

    const trickle = fakeFetch({
      [START.href]: () => new Response(new ReadableStream<Uint8Array>({ start(c) { c.enqueue(new TextEncoder().encode(ICS)); } })),
    });
    expect(await fetchCalendar(START, { fetch: trickle.doFetch, resolve: publicDns, timeoutMs: 20 })).toEqual({ error: "timeout" });
  });

  it("knows a calendar by its first line", () => {
    expect(looksLikeCalendar("\uFEFF\r\n  BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(looksLikeCalendar("begin:vcalendar")).toBe(true);
    expect(looksLikeCalendar("BEGIN:VCARD")).toBe(false);
  });
});
