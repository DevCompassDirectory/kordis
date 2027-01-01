import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { MAX_LANES } from "./calendarLanes";
import { MonthCalendar, type CalendarEvent } from "./MonthCalendar";

const event = (key: string, from: string, to: string, extra: Partial<CalendarEvent> = {}): CalendarEvent => ({
  key,
  from,
  to,
  title: key,
  kind: "project",
  ...extra,
});

describe("MonthCalendar", () => {
  it("draws a bar as a button with its name, over its days, and gives the bar on a click", async () => {
    const onEvent = vi.fn();
    const { user } = renderUi(
      <MonthCalendar
        month="2027-01"
        today="2027-01-13"
        events={[event("Lowlands", "2027-01-11", "2027-01-14", { sub: "21 van 31", open: true, attrs: { "data-agenda-item": "project" } })]}
        onEvent={onEvent}
      />,
    );
    const bar = screen.getByRole("button", { name: /Lowlands/ });
    expect(bar.textContent).toContain("21 van 31");
    expect(bar.textContent).toContain("Nog plekken open");
    expect(bar.getAttribute("data-agenda-item")).toBe("project");
    expect(bar.style.gridColumn).toBe("1 / 5");
    await user.click(bar);
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ key: "Lowlands" }), bar);
  });

  it("marks today, mutes another month and stripes a blocked day", () => {
    const { container } = renderUi(
      <MonthCalendar month="2027-01" today="2027-01-13" events={[]} blocked={["2027-01-20"]} onEvent={() => undefined} />,
    );
    const now = container.querySelector("[aria-current='date']")!;
    expect(now.querySelector("[aria-hidden='true']")!.textContent).toBe("13");
    expect(now.querySelector(".sr-only")!.textContent).toContain("vandaag");
    expect(container.querySelector("[data-day='2026-12-28']")!.className).toContain("bg-surface-other-month");
    expect(container.querySelector("[data-day='2027-01-20']")!.hasAttribute("data-blocked")).toBe(true);
    expect(container.querySelectorAll("[data-week]")).toHaveLength(5);
  });

  it("cuts a bar at the week: dashed where it began before", () => {
    const { container } = renderUi(
      <MonthCalendar month="2027-01" today="2027-01-01" events={[event("Tour", "2027-01-08", "2027-01-12")]} onEvent={() => undefined} />,
    );
    const bars = container.querySelectorAll("[data-week] button");
    expect(bars).toHaveLength(2);
    expect(bars[0]!.hasAttribute("data-goes")).toBe(true);
    expect(bars[1]!.hasAttribute("data-cont")).toBe(true);
    expect(bars[1]!.className).toContain("border-dashed");
  });

  it("shows three lanes and +N meer in a row of its own; onMore gets the day", async () => {
    const onMore = vi.fn();
    const events = ["a", "b", "c", "d", "e"].map((key) => event(key, "2027-01-13", "2027-01-13"));
    const { user } = renderUi(
      <MonthCalendar month="2027-01" today="2027-01-01" events={events} onEvent={() => undefined} onMore={onMore} />,
    );
    const shown = screen.getAllByRole("button").filter((b) => b.hasAttribute("data-kind"));
    expect(shown).toHaveLength(3);
    expect(Math.max(...shown.map((b) => Number(b.style.gridRow)))).toBe(4);
    const more = screen.getByRole("button", { name: /2 meer/ });
    expect(more.querySelector(".max-sm\\:hidden")!.textContent).toBe("+2 meer");
    expect(more.style.gridRowStart).toBe("5");
    await user.click(more);
    expect(onMore).toHaveBeenCalledWith("2027-01-13", more);
  });

  it("without onMore, +N meer opens onDay; without both it is plain text", async () => {
    const onDay = vi.fn();
    const events = ["a", "b", "c", "d"].map((key) => event(key, "2027-01-13", "2027-01-13"));
    const { user, unmount } = renderUi(
      <MonthCalendar month="2027-01" today="2027-01-01" events={events} onEvent={() => undefined} onDay={onDay} />,
    );
    await user.click(screen.getByRole("button", { name: /1 meer/ }));
    expect(onDay).toHaveBeenCalledWith("2027-01-13", expect.any(HTMLElement));
    unmount();
    renderUi(<MonthCalendar month="2027-01" today="2027-01-01" events={events} onEvent={() => undefined} />);
    expect(screen.queryByRole("button", { name: /meer/ })).toBeNull();
    expect(screen.getByText("+1 meer").tagName).toBe("SPAN");
  });

  it("with onDay a day is a button, and the arrows go from day to day", async () => {
    const onDay = vi.fn();
    const { user } = renderUi(<MonthCalendar month="2027-01" today="2027-01-13" events={[]} onEvent={() => undefined} onDay={onDay} />);
    const day = screen.getByRole("button", { name: /13 jan/ });
    expect(day.getAttribute("aria-current")).toBe("date");
    await user.click(day);
    expect(onDay).toHaveBeenCalledWith("2027-01-13", day);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement!.getAttribute("data-cal-day")).toBe("2027-01-14");
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement!.getAttribute("data-cal-day")).toBe("2027-01-21");
  });

  it("shows a legend and a header", () => {
    renderUi(
      <MonthCalendar
        month="2027-01"
        today="2027-01-01"
        events={[]}
        onEvent={() => undefined}
        header={<h2>januari 2027</h2>}
        legend={[
          { kind: "project", label: "Vast" },
          { kind: "open", label: "Nog plekken open" },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "januari 2027" })).toBeTruthy();
    expect(screen.getByText("Vast")).toBeTruthy();
  });

  it("draws a bar with href as a link, and a static bar as plain text without a click", async () => {
    const onEvent = vi.fn();
    const { user, container } = renderUi(
      <MonthCalendar
        month="2027-01"
        today="2027-01-01"
        events={[
          event("Lowlands", "2027-01-11", "2027-01-12", { kind: "klus", href: "/klussen/k1", attrs: { "data-agenda-item": "job" } }),
          event("Vastgehouden", "2027-01-14", "2027-01-14", { kind: "vraag", static: true }),
        ]}
        onEvent={onEvent}
      />,
    );
    const link = screen.getByRole("link", { name: /Lowlands/ });
    expect(link.getAttribute("href")).toBe("/klussen/k1");
    expect(link.getAttribute("data-agenda-item")).toBe("job");
    expect(link.getAttribute("data-kind")).toBe("klus");
    expect(screen.queryByRole("button", { name: /Vastgehouden/ })).toBeNull();
    const still = container.querySelector("[data-kind='vraag']")!;
    expect(still.tagName).toBe("SPAN");
    expect(still.className).toContain("border-dotted");
    await user.click(still);
    expect(onEvent).not.toHaveBeenCalled();
  });

  it("names a day for a screen reader in text, not with aria-label on a span, also when it is blocked", () => {
    const { container } = renderUi(
      <MonthCalendar month="2027-01" today="2027-01-13" events={[]} blocked={["2027-01-13", "2027-01-20"]} onEvent={() => undefined} />,
    );
    expect(container.querySelector("span[aria-label]")).toBeNull();
    const now = container.querySelector("[data-day='2027-01-13'] .sr-only")!;
    expect(now.textContent).toMatch(/13 jan, vandaag, geblokkeerd/);
    expect(container.querySelector("[data-day='2027-01-20'] .sr-only")!.textContent).toMatch(/20 jan, geblokkeerd/);
    expect(container.querySelector("[data-day='2027-01-21'] .sr-only")!.textContent).not.toMatch(/geblokkeerd/);
  });

  it("with onDay a blocked day says so in its name", () => {
    renderUi(<MonthCalendar month="2027-01" today="2027-01-01" events={[]} blocked={["2027-01-20"]} onEvent={() => undefined} onDay={() => undefined} />);
    expect(screen.getByRole("button", { name: /20 jan, geblokkeerd/ })).toBeTruthy();
  });

  it("takes the rows of the lanes from MAX_LANES", () => {
    const { container } = renderUi(<MonthCalendar month="2027-01" today="2027-01-01" events={[]} onEvent={() => undefined} />);
    const week = container.querySelector<HTMLElement>("[data-week]")!;
    expect(week.style.getPropertyValue("--lanes")).toBe(String(MAX_LANES + 1));
    expect(week.className).toContain("repeat(var(--lanes),auto)");
  });

  it("says +N on a phone and +N meer above it, with the whole sentence for a screen reader", () => {
    const events = ["a", "b", "c", "d", "e"].map((key) => event(key, "2027-01-13", "2027-01-13"));
    const { container } = renderUi(
      <MonthCalendar month="2027-01" today="2027-01-01" events={events} onEvent={() => undefined} onMore={() => undefined} />,
    );
    const more = container.querySelector<HTMLElement>("[data-more='2027-01-13']")!;
    expect(more.querySelector(".sm\\:hidden")!.textContent).toBe("+2");
    expect(more.querySelector(".max-sm\\:hidden")!.textContent).toBe("+2 meer");
    expect(more.getAttribute("aria-label")).toMatch(/2 meer op wo 13 jan/);
  });

  it("as plain text +N meer has its sentence in text for a screen reader", () => {
    const events = ["a", "b", "c", "d"].map((key) => event(key, "2027-01-13", "2027-01-13"));
    const { container } = renderUi(<MonthCalendar month="2027-01" today="2027-01-01" events={events} onEvent={() => undefined} />);
    const more = container.querySelector<HTMLElement>("[data-more='2027-01-13']")!;
    expect(more.hasAttribute("aria-label")).toBe(false);
    expect(more.querySelector(".sr-only")!.textContent).toMatch(/1 meer op wo 13 jan/);
  });
});
