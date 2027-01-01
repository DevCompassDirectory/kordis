import { describe, expect, it } from "vitest";
import { initialView, phoneQuery } from "./useAgendaView";

/* ARCHITECTUUR 3.3 and 3.146: the phone breakpoint is 700, the same as sm in index.css. */
describe("The phone in the agenda (O.3, O.57)", () => {
  it("counts a screen up to 699 pixels as a phone", () => {
    expect(phoneQuery).toBe("(max-width: 699px)");
  });

  it("opens the list on a phone, whatever was chosen before (ARCHITECTUUR 3.206)", () => {
    expect(initialView("month", true)).toBe("list");
    expect(initialView("week", true)).toBe("list");
    expect(initialView("month", false)).toBe("month");
  });
});
