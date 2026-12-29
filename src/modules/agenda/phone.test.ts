import { describe, expect, it } from "vitest";
import { phoneQuery } from "./useAgendaView";

/* ARCHITECTUUR 3.3 and 3.146: the phone breakpoint is 700, the same as sm in index.css. */
describe("The phone in the agenda (O.3)", () => {
  it("counts a screen up to 699 pixels as a phone", () => {
    expect(phoneQuery).toBe("(max-width: 699px)");
  });
});
