// Signals (COMPONENTS 5.5, DATABASE 10.5, ARCHITECTUUR 3.87). A private channel says that something
// happened, never what: there is nothing in it. Whoever listens reads again, with his own rights. The
// database decides who may listen: on profile:<id> only that person, on org:<id> only owner and planner.
// One channel per topic, however many parts of the page listen; it closes when the last one stops.
import type { RealtimeChannel } from "@supabase/supabase-js";
import { useEffect, useRef } from "react";
import { getSupabase, type KordisClient } from "./supabase";

export type SignalTopic = `profile:${string}` | `org:${string}`;
export type SignalListener = (event: string) => void;

interface Open {
  client: KordisClient;
  channel: RealtimeChannel;
  listeners: Set<SignalListener>;
}

const open = new Map<string, Open>();

function listen(topic: SignalTopic, listener: SignalListener): () => void {
  const client = getSupabase();
  if (!client) return () => undefined;
  let entry = open.get(topic);
  if (!entry || entry.client !== client) {
    const listeners = new Set<SignalListener>();
    let channel: RealtimeChannel;
    try {
      channel = client
        .channel(topic, { config: { private: true } })
        .on("broadcast", { event: "*" }, (message: { event: string }) => {
          for (const each of listeners) each(message.event);
        });
    } catch {
      // A signal is never needed for the page itself: without Realtime the page works as before.
      return () => undefined;
    }
    const made: Open = { client, channel, listeners };
    open.set(topic, made);
    entry = made;
    // The channel is private: Realtime checks the session first. Closed before that, nothing is opened.
    void client.realtime
      .setAuth()
      .catch(() => undefined)
      .then(() => {
        if (open.get(topic) === made) channel.subscribe();
      });
  }
  const current = entry;
  current.listeners.add(listener);
  return () => {
    current.listeners.delete(listener);
    if (current.listeners.size > 0 || open.get(topic) !== current) return;
    open.delete(topic);
    void current.client.removeChannel(current.channel);
  };
}

/**
 * Listen on a channel while the component is there. Without a topic (no session, no right) nothing
 * happens. onEvent gets the name of the event: notification or signature.
 */
export function useSignal(topic: SignalTopic | null, onEvent: SignalListener): void {
  const latest = useRef(onEvent);
  useEffect(() => {
    latest.current = onEvent;
  }, [onEvent]);
  useEffect(() => {
    if (!topic) return;
    return listen(topic, (event) => latest.current(event));
  }, [topic]);
}

/** For a test: forget every open channel. */
export function resetSignalsForTest(): void {
  open.clear();
}
