import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Signals } from "./Signals";

const listeners = new Map<string, (event: string) => void>();
vi.mock("~/core/data/signals", () => ({
  useSignal: (topic: string | null, onEvent: (event: string) => void) => {
    if (topic) listeners.set(topic, onEvent);
  },
}));

afterEach(() => listeners.clear());

function show(role: "owner" | "planner" | "project_lead" | "employee" | "crew", profileId: string | null = "p1") {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  render(
    <QueryClientProvider client={queryClient}>
      <Signals profileId={profileId} orgId="o1" role={role} />
    </QueryClientProvider>,
  );
  return invalidate;
}

describe("Signals", () => {
  it("listens on your own channel and, as owner or planner, on the company's", () => {
    show("owner");
    expect([...listeners.keys()].sort()).toEqual(["org:o1", "profile:p1"]);
    listeners.clear();
    show("planner");
    expect([...listeners.keys()].sort()).toEqual(["org:o1", "profile:p1"]);
  });

  it("does not listen on the company's channel as project lead, employee or crew", () => {
    for (const role of ["project_lead", "employee", "crew"] as const) {
      listeners.clear();
      show(role);
      expect([...listeners.keys()]).toEqual(["profile:p1"]);
    }
  });

  it("reads again what is on the screen on any signal", () => {
    const invalidate = show("owner");
    listeners.get("profile:p1")!("notification");
    listeners.get("org:o1")!("signature");
    expect(invalidate).toHaveBeenCalledTimes(2);
    expect(invalidate).toHaveBeenCalledWith();
  });

  it("listens on no own channel without a session", () => {
    show("employee", null);
    expect(listeners.size).toBe(0);
  });
});
