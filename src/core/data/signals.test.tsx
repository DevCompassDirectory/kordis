import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSignalsForTest, useSignal } from "./signals";
import { type KordisClient, setSupabaseForTest } from "./supabase";

type Handler = (message: { event: string }) => void;

function fakeClient() {
  const channels: { topic: string; options: unknown; handler: Handler | null; subscribed: boolean; removed: boolean }[] = [];
  const client = {
    realtime: { setAuth: vi.fn(() => Promise.resolve()) },
    channel: vi.fn((topic: string, options: unknown) => {
      const made = { topic, options, handler: null as Handler | null, subscribed: false, removed: false };
      channels.push(made);
      const channel = {
        on: (_type: string, _filter: unknown, handler: Handler) => {
          made.handler = handler;
          return channel;
        },
        subscribe: () => {
          made.subscribed = true;
          return channel;
        },
        made,
      };
      return channel;
    }),
    removeChannel: vi.fn((channel: { made: { removed: boolean } }) => {
      channel.made.removed = true;
      return Promise.resolve("ok");
    }),
  };
  return { client: client as unknown as KordisClient, channels, raw: client };
}

afterEach(() => {
  resetSignalsForTest();
  setSupabaseForTest(undefined);
});

describe("useSignal", () => {
  it("opens a private channel for the topic, after the session is set, and passes the event", async () => {
    const { client, channels, raw } = fakeClient();
    setSupabaseForTest(client);
    const seen: string[] = [];
    renderHook(() => useSignal("profile:p1", (event) => seen.push(event)));
    await waitFor(() => expect(channels[0]?.subscribed).toBe(true));
    expect(raw.realtime.setAuth).toHaveBeenCalled();
    expect(channels[0]).toMatchObject({ topic: "profile:p1", options: { config: { private: true } } });
    act(() => channels[0]!.handler!({ event: "notification" }));
    expect(seen).toEqual(["notification"]);
  });

  it("shares one channel when two parts listen, and closes it when the last one stops", async () => {
    const { client, channels, raw } = fakeClient();
    setSupabaseForTest(client);
    const a = vi.fn();
    const b = vi.fn();
    const first = renderHook(() => useSignal("org:o1", a));
    const second = renderHook(() => useSignal("org:o1", b));
    await waitFor(() => expect(channels[0]?.subscribed).toBe(true));
    expect(raw.channel).toHaveBeenCalledTimes(1);
    act(() => channels[0]!.handler!({ event: "signature" }));
    expect(a).toHaveBeenCalledWith("signature");
    expect(b).toHaveBeenCalledWith("signature");
    first.unmount();
    expect(raw.removeChannel).not.toHaveBeenCalled();
    second.unmount();
    expect(channels[0]!.removed).toBe(true);
  });

  it("uses the newest callback without opening the channel again", async () => {
    const { client, channels, raw } = fakeClient();
    setSupabaseForTest(client);
    const old = vi.fn();
    const fresh = vi.fn();
    const hook = renderHook(({ onEvent }) => useSignal("profile:p1", onEvent), { initialProps: { onEvent: old } });
    await waitFor(() => expect(channels[0]?.subscribed).toBe(true));
    hook.rerender({ onEvent: fresh });
    act(() => channels[0]!.handler!({ event: "notification" }));
    expect(fresh).toHaveBeenCalledOnce();
    expect(old).not.toHaveBeenCalled();
    expect(raw.channel).toHaveBeenCalledTimes(1);
  });

  it("does nothing without a topic or without a client, and never subscribes a channel closed before its session", async () => {
    const { client, channels, raw } = fakeClient();
    setSupabaseForTest(client);
    renderHook(() => useSignal(null, vi.fn()));
    expect(raw.channel).not.toHaveBeenCalled();
    const early = renderHook(() => useSignal("profile:p2", vi.fn()));
    early.unmount();
    await Promise.resolve();
    await Promise.resolve();
    expect(channels[0]!.subscribed).toBe(false);
    expect(channels[0]!.removed).toBe(true);
    setSupabaseForTest(null);
    resetSignalsForTest();
    expect(() => renderHook(() => useSignal("profile:p3", vi.fn()))).not.toThrow();
    setSupabaseForTest({} as KordisClient);
    expect(() => renderHook(() => useSignal("profile:p4", vi.fn()))).not.toThrow();
  });
});
