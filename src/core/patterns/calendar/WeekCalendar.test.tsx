import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import type { CalendarEvent } from "./MonthCalendar";
import { WeekCalendar } from "./WeekCalendar";

const days = ["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-16", "2027-01-17"];

describe("WeekCalendar", () => {
  it("puts an event as a block on every day it touches, and gives the block on a click", async () => {
    const onEvent = vi.fn();
    const events: CalendarEvent[] = [
      { key: "fz", from: "2027-01-15", to: "2027-01-17", title: "Festival Zuid", sub: "9 van 15", kind: "project", open: true },
      { key: "beurs", from: "2027-01-16", to: "2027-01-16", title: "Beurs", sub: "16 mensen", kind: "voorlopig" },
    ];
    const { user, container } = renderUi(<WeekCalendar days={days} today="2027-01-13" events={events} onEvent={onEvent} />);
    expect(screen.getAllByRole("button", { name: /Festival Zuid/ })).toHaveLength(3);
    expect(container.querySelectorAll("[data-day='2027-01-16'] button")).toHaveLength(2);
    expect(container.querySelector("[data-day='2027-01-16']")!.className).toContain("bg-surface-weekend");
    expect(container.querySelector("[aria-current='date']")!.textContent).toContain("13");
    const beurs = screen.getByRole("button", { name: /Beurs/ });
    expect(beurs.className).toContain("border-l-border-said-yes");
    await user.click(beurs);
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ key: "beurs" }), beurs);
  });

  it("names each day in a heading, and stripes a blocked day like the month", () => {
    const { container } = renderUi(
      <WeekCalendar days={days} today="2027-01-13" events={[]} blocked={["2027-01-13", "2027-01-16"]} onEvent={() => undefined} />,
    );
    expect(container.querySelector("div[aria-label]")).toBeNull();
    expect(screen.getByRole("heading", { name: /13 jan, vandaag, geblokkeerd/ }).getAttribute("aria-current")).toBe("date");
    expect(screen.getByRole("heading", { name: /12 jan/ }).textContent).not.toMatch(/geblokkeerd/);
    const blocked = container.querySelector("[data-day='2027-01-16']")!;
    expect(blocked.hasAttribute("data-blocked")).toBe(true);
    expect(blocked.className).toContain("repeating-linear-gradient");
    expect(blocked.className).not.toContain("bg-surface-weekend");
    expect(container.querySelector("[data-day='2027-01-17']")!.hasAttribute("data-blocked")).toBe(false);
  });

  it("draws a block with href as a link, and a static block without a click", () => {
    const events: CalendarEvent[] = [
      { key: "k", from: "2027-01-12", to: "2027-01-12", title: "Opbouw", kind: "klus", href: "/klussen/k1" },
      { key: "h", from: "2027-01-13", to: "2027-01-13", title: "Vastgehouden", kind: "vraag", static: true },
    ];
    const { container } = renderUi(<WeekCalendar days={days} today="2027-01-13" events={events} onEvent={() => undefined} />);
    expect(screen.getByRole("link", { name: /Opbouw/ }).getAttribute("href")).toBe("/klussen/k1");
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("[data-kind='vraag']")!.tagName).toBe("SPAN");
  });
});
