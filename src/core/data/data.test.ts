// The data layer of step 0.2: the codes become texts, and the call carries the session.
import { describe, expect, it, vi } from "vitest";
import { callFunction } from "./callFunction";
import { errorText } from "./functionError";
import { createQueryClient, NotFoundError } from "./queryClient";

describe("errorText", () => {
  it("gives the general text for a code the app does not know (the check of step 0.2)", () => {
    expect(errorText({ code: "something_new" as never })).toEqual({ key: "common.error.generic" });
    expect(errorText(null)).toEqual({ key: "common.error.generic" });
  });

  it("gives one text for does not exist and may not be seen", () => {
    expect(errorText({ code: "not_found" })).toEqual({ key: "common.error.notFound" });
  });

  it("puts the minutes in the text for too many tries, and the general text without them", () => {
    expect(errorText({ code: "rate_limited", minutes: 12 })).toEqual({ key: "common.error.tooMany", values: { minutes: 12 } });
    expect(errorText({ code: "rate_limited" })).toEqual({ key: "common.error.generic" });
  });

  it("names the reason for cannot hire, with the link, and the general text for an unknown reason", () => {
    expect(errorText({ code: "cannot_hire", reason: "free_used" })).toEqual({ key: "common.error.cannotHire.freeUsed", modulesLink: true });
    expect(errorText({ code: "cannot_hire", reason: "pilot_ended" }).key).toBe("common.error.cannotHire.pilotEnded");
    expect(errorText({ code: "cannot_hire", reason: "cancelled" }).key).toBe("common.error.cannotHire.cancelled");
    expect(errorText({ code: "cannot_hire", reason: "whatever" })).toEqual({ key: "common.error.generic" });
  });

  it.each(["invalid_input", "conflict", "locked", "unavailable", "token_expired", "wrong_account"] as const)(
    "gives the general text for %s until its page has its own",
    (code) => {
      expect(errorText({ code })).toEqual({ key: "common.error.generic" });
    },
  );
});

describe("callFunction", () => {
  const access = { url: "https://project.example", publishableKey: "public-key" };
  const answer = () => vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { done: true } })));

  it("sends the session as a bearer token when there is one", async () => {
    const doFetch = answer();
    const result = await callFunction("invite-member", { email: "a@b.nl" }, { accessToken: "token-1", access, doFetch });
    expect(result).toEqual({ ok: true, data: { done: true } });
    const [url, init] = doFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://project.example/functions/v1/invite-member");
    expect(init.headers).toMatchObject({ apikey: "public-key", Authorization: "Bearer token-1" });
  });

  it("sends no session from the site", async () => {
    const doFetch = answer();
    await callFunction("submit-contact", {}, { access, doFetch });
    const [, init] = doFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.headers).not.toHaveProperty("Authorization");
  });

  it("turns a network error, a strange answer or a missing setting into unavailable", async () => {
    const broken = vi.fn(async () => {
      throw new Error("offline");
    });
    expect(await callFunction("x", {}, { access, doFetch: broken })).toEqual({ ok: false, error: { code: "unavailable" } });
    const strange = vi.fn(async () => new Response("<html>"));
    expect(await callFunction("x", {}, { access, doFetch: strange })).toEqual({ ok: false, error: { code: "unavailable" } });
    expect(await callFunction("x", {}, { access: { url: undefined, publishableKey: undefined } })).toEqual({ ok: false, error: { code: "unavailable" } });
  });
});

describe("createQueryClient", () => {
  it("tries once more after a hiccup, never after not found", () => {
    const retry = createQueryClient().getDefaultOptions().queries!.retry as (failures: number, error: Error) => boolean;
    expect(retry(0, new Error("network"))).toBe(true);
    expect(retry(1, new Error("network"))).toBe(false);
    expect(retry(0, new NotFoundError())).toBe(false);
  });
});
