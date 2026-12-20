import { afterEach, describe, expect, it, vi } from "vitest";
import { hasStoredSession } from "./storedSession";

const store = new Map<string, string>();
vi.stubGlobal("window", {
  localStorage: {
    get length() {
      return store.size;
    },
    key: (i: number) => [...store.keys()][i] ?? null,
  },
});

afterEach(() => store.clear());

describe("hasStoredSession", () => {
  it("is true only with the key of a Supabase session", () => {
    expect(hasStoredSession()).toBe(false);
    store.set("kordis-theme", "dark");
    expect(hasStoredSession()).toBe(false);
    store.set("sb-drdiccddawqszctkfmnc-auth-token", "{}");
    expect(hasStoredSession()).toBe(true);
  });
});
