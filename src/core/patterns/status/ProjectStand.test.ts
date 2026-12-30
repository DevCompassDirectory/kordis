import { describe, expect, it } from "vitest";
import { projectStand } from "./ProjectStand";

const at = "2026-12-31T10:00:00Z";

describe("projectStand", () => {
  it.each([
    [null, null, "option"],
    [at, null, "provisional"],
    [at, at, "firm"],
    // Cannot happen since 0119, and stays an option if it does.
    [null, at, "option"],
  ] as const)("client %s, planning %s: %s", (client, planning, stand) => {
    expect(projectStand(client, planning)).toBe(stand);
  });
});
