import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { StatusChip } from "~/core/patterns";
import { CertificateFlag } from "./CertificateFlag";
import { ClashMark, type ClashMarkProps } from "./ClashMark";
import { DayGrid, DayGridEntry } from "./DayGrid";
import { ShiftAvailability } from "./ShiftAvailability";
import { WaitingList } from "./WaitingList";
import { RoleLabels } from "./RoleLabels";
import { RolePicker } from "./RolePicker";
import { ShiftLine, type ShiftLineProps, shiftDayOf } from "./ShiftLine";

describe("ShiftLine", () => {
  it("shows the day, the name, the times and the role", () => {
    renderUi(
      <ShiftLine
        day="2027-03-03"
        startsAt="2027-03-03T07:00:00Z"
        endsAt="2027-03-03T16:00:00Z"
        name="Opbouw"
        roleName="stagehand"
      />,
    );
    expect(screen.getByText("wo 3 mrt")).toBeInTheDocument();
    expect(screen.getByText("Opbouw, 08:00 tot 17:00")).toBeInTheDocument();
    expect(screen.getByText("als stagehand")).toBeInTheDocument();
  });

  it("says the next day for a shift past midnight, and keeps it on the day it starts", () => {
    renderUi(
      <ShiftLine
        day="2027-03-03"
        startsAt="2027-03-03T21:00:00Z"
        endsAt="2027-03-04T03:00:00Z"
        name="Afbouw"
      />,
    );
    expect(
      screen.getByText("Afbouw, 22:00 tot 04:00 de volgende dag"),
    ).toBeInTheDocument();
    expect(shiftDayOf("2027-03-03T23:30:00Z")).toBe("2027-03-04");
  });

  it("shows the state only for whoever stands on it, with the day it lapsed", () => {
    renderUi(
      <ShiftLine
        day="2027-03-03"
        startsAt="2027-03-03T07:00:00Z"
        endsAt="2027-03-03T16:00:00Z"
        state="removed"
        removedOn="2027-03-01"
      />,
    );
    expect(screen.getByText("Vervallen op ma 1 mrt")).toBeInTheDocument();
  });

  it("has no prop for a price, a count or other names", () => {
    expectTypeOf<ShiftLineProps>().not.toHaveProperty("rate");
    expectTypeOf<ShiftLineProps>().not.toHaveProperty("count");
    expectTypeOf<ShiftLineProps>().not.toHaveProperty("others");
  });
});

describe("RolePicker", () => {
  const roles = [
    { id: "r1", name: "stagehand" },
    { id: "r2", name: "rigger" },
  ];

  it("chooses and unchooses roles", () => {
    const onChange = vi.fn();
    renderUi(<RolePicker roles={roles} value={["r1"]} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("rigger"));
    expect(onChange).toHaveBeenLastCalledWith(["r1", "r2"]);
    fireEvent.click(screen.getByLabelText("stagehand"));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("makes a new role with only a name, and picks an existing one instead of a double", async () => {
    const onChange = vi.fn();
    const onCreate = vi.fn(async () => ({ id: "r3" }));
    renderUi(
      <RolePicker
        roles={roles}
        value={[]}
        onChange={onChange}
        onCreate={onCreate}
        createLabel="Nieuwe rol"
      />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Nieuwe rol" }), {
      target: { value: "Rigger" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Nieuwe rol" }));
    expect(onCreate).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenLastCalledWith(["r2"]);
    fireEvent.change(screen.getByRole("textbox", { name: "Nieuwe rol" }), {
      target: { value: "lichttechnicus" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Nieuwe rol" }));
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith(["r3"]));
    expect(onCreate).toHaveBeenCalledWith("lichttechnicus");
  });

  it("puts Nieuwe rol on the line of the field, as high as the field, with the hint under the whole row", () => {
    const { container } = renderUi(
      <RolePicker
        roles={roles}
        value={[]}
        onChange={() => {}}
        onCreate={async () => ({ id: "r3" })}
        createLabel="Nieuwe rol"
        createHint="Alleen een naam."
      />,
    );
    const row = container.querySelector("[data-field-row]")!;
    const button = screen.getByRole("button", { name: "Nieuwe rol" });
    expect(row.contains(button)).toBe(true);
    expect(
      row.contains(screen.getByRole("textbox", { name: "Nieuwe rol" })),
    ).toBe(true);
    expect(button.className).toContain("h-10");
    expect(row.contains(screen.getByText("Alleen een naam."))).toBe(false);
  });

  it("has no field to make a role without onCreate", () => {
    renderUi(<RolePicker roles={roles} value={[]} onChange={() => {}} />);
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("RoleLabels", () => {
  it("shows the roles on name, each once, and nothing without roles", () => {
    const { container } = renderUi(
      <RoleLabels roles={["rigger", "Heftruckchauffeur", "stagehand"]} />,
    );
    expect(
      [...container.querySelectorAll("li")].map((li) => li.textContent),
    ).toEqual(["Heftruckchauffeur", "rigger", "stagehand"]);
    const empty = renderUi(<RoleLabels roles={[]} />);
    expect(empty.container.querySelector("[data-role-labels]")).toBeNull();
  });
});

describe("CertificateFlag", () => {
  it("is a sign with the word of the page, never only an icon", () => {
    renderUi(
      <CertificateFlag state="not_shared">
        Deelt zijn paspoort niet
      </CertificateFlag>,
    );
    expect(screen.getByText("Deelt zijn paspoort niet")).toBeTruthy();
    expect(
      document
        .querySelector("[data-certificate-flag=not_shared] svg")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");
  });

  it("on a phone has the 12/18 of the quiet values and a smaller icon on the first line; from 640 the words never break", () => {
    renderUi(
      <CertificateFlag state="missing">
        Er ontbreekt een vereist certificaat
      </CertificateFlag>,
    );
    const flag = document.querySelector<HTMLElement>(
      "[data-certificate-flag=missing]",
    )!;
    expect(flag.className).toContain("max-sm:text-[12px]");
    expect(flag.className).toContain("max-sm:leading-[18px]");
    expect(flag.className).toContain("text-[13px]");
    const icon = flag.querySelector("svg")!;
    expect(icon.getAttribute("class")).toContain("size-3");
    expect(icon.getAttribute("class")).toContain("sm:size-4");
    // The icon is centred on the first line: (18 - 12) / 2 on a phone, (20 - 16) / 2 from 640.
    expect(icon.getAttribute("class")).toContain("mt-[3px]");
    expect(icon.getAttribute("class")).toContain("sm:mt-0.5");
    expect(flag.className).toContain("items-start");
    expect(
      screen.getByText("Er ontbreekt een vereist certificaat"),
    ).toHaveClass("sm:whitespace-nowrap");
  });
});

describe("the patterns of Inhuur", () => {
  it("a clash for the planner says only busy, or the own project; the type has no reason", () => {
    renderUi(<ClashMark audience="planner" />);
    expect(screen.getByText("Bezet op deze tijd")).toBeTruthy();
    renderUi(
      <ClashMark
        audience="planner"
        ownProject={{ id: "p2", name: "Zomerfestival" }}
      />,
    );
    expect(
      screen.getByText("Staat op deze tijd al op Zomerfestival"),
    ).toBeTruthy();
    expectTypeOf<
      Extract<ClashMarkProps, { audience: "planner" }>
    >().not.toHaveProperty("what");
  });

  it("availability per shift in words, a place in its word, and nothing waits when nothing waits", () => {
    renderUi(
      <ShiftAvailability
        shifts={[
          { shiftId: "s1", state: "can" },
          { shiftId: "s2", state: "unknown" },
        ]}
      />,
    );
    expect(screen.getByText("Kan")).toBeTruthy();
    expect(screen.getByText("Onbekend")).toBeTruthy();
    renderUi(<StatusChip status={{ kind: "slot", state: "awaiting_times" }} />);
    expect(screen.getByText("Wacht op akkoord over tijden")).toBeTruthy();
    const { container } = renderUi(
      <WaitingList title="Wat op je wacht" items={[]} />,
    );
    expect(container.querySelector("[data-waiting-list]")).toBeNull();
  });

  it("what waits is a card named by its title in the header band, with the lines from edge to edge", () => {
    const { container } = renderUi(
      <WaitingList
        title="Wat op je wacht"
        items={[
          {
            key: "1",
            text: "Sven heeft nog niet geantwoord",
            action: <button type="button">Herinner</button>,
          },
          {
            key: "2",
            text: "Anna vraagt andere tijden",
            action: <button type="button">Bekijken</button>,
          },
        ]}
      />,
    );
    const region = screen.getByRole("region", { name: "Wat op je wacht" });
    const title = screen.getByRole("heading", {
      level: 2,
      name: "Wat op je wacht",
    });
    expect(title.closest("header")).toBeTruthy();
    expect(region.querySelectorAll("h2")).toHaveLength(1);
    // Flush: the body has no padding, each line gives its own.
    expect(region.querySelector("[data-card-body]")!.className).not.toContain(
      "p-4",
    );
    const list = container.querySelector("ul[data-waiting-list]")!;
    expect(list.className).toContain("divide-y");
    const lines = [...list.querySelectorAll("li")];
    expect(lines).toHaveLength(2);
    for (const line of lines) {
      expect(line.className).toContain("px-4");
      expect(line.className).toContain("py-2.5");
      expect(line.className).toContain("items-center");
      expect(line.className).toContain("justify-between");
    }
  });

  it("the grid keeps the rows in the order it gets", () => {
    renderUi(
      <DayGrid
        label="Per persoon"
        corner="Wie"
        days={["2027-03-03"]}
        rows={["Zoe", "Anna"]}
        rowKey={(r) => r}
        rowLabel={(r) => r}
        cell={() => "x"}
      />,
    );
    const names = [...document.querySelectorAll("tbody th")].map(
      (th) => th.textContent,
    );
    expect(names).toEqual(["Zoe", "Anna"]);
  });

  it("a cell is compact: the times on line 1, the role on line 2, and the whole shift in its title", () => {
    const { container } = renderUi(
      <DayGrid
        label="Per persoon"
        corner="Wie"
        days={["2027-03-03"]}
        rows={["Zoe"]}
        rowKey={(r) => r}
        rowLabel={(r) => r}
        cell={() => (
          <DayGridEntry
            time="08:00 tot 19:00"
            detail="Podiumbouwer"
            title="opbouw, 08:00 tot 19:00"
          />
        )}
      />,
    );
    const entry = container.querySelector(
      "table [data-day-grid-entry]",
    ) as HTMLElement;
    expect(entry.title).toBe("opbouw, 08:00 tot 19:00");
    const [, time, role] = [...entry.children] as HTMLElement[];
    expect(time!.textContent).toBe("08:00 tot 19:00");
    expect(time).toHaveClass("whitespace-nowrap");
    expect(role!.textContent).toBe("Podiumbouwer");
    // A screen reader hears the whole shift once, not the times twice.
    expect(entry.querySelector(".sr-only")!.textContent).toBe(
      "opbouw, 08:00 tot 19:00",
    );
    expect(time).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("thead th + th")).toHaveClass(
      "min-w-[7rem]",
    );
  });

  it("shows a title as the header band inside its box, and is named by it", () => {
    const { container } = renderUi(
      <DayGrid
        title="De dagen"
        corner="Wie"
        days={["2027-03-03"]}
        rows={["Zoe"]}
        rowKey={(r) => r}
        rowLabel={(r) => r}
        cell={() => "x"}
      />,
    );
    const band = container.querySelector<HTMLElement>("[data-day-grid-title]")!;
    expect(band.className).toContain("min-h-12");
    expect(band.className).toContain("border-b");
    expect(band.querySelector("h2")).toHaveTextContent("De dagen");
    // The band stands inside the box, above the days, and the fade covers the days only.
    const box = band.parentElement!;
    expect(box.className).toContain("rounded-lg");
    expect(box.contains(container.querySelector("table"))).toBe(true);
    const fade = container.querySelector("[data-day-grid-scroll]")!
      .nextElementSibling as HTMLElement;
    expect(fade.className).toContain("absolute");
    expect(fade.parentElement!.className).toContain("relative");
    expect(fade.parentElement!.contains(band)).toBe(false);
    expect(container.querySelector("table")!.getAttribute("aria-label")).toBe(
      "De dagen",
    );
  });

  it("without a title has no band, and the label names the grid", () => {
    const { container } = renderUi(
      <DayGrid
        label="Per persoon"
        corner="Wie"
        days={["2027-03-03"]}
        rows={["Zoe"]}
        rowKey={(r) => r}
        rowLabel={(r) => r}
        cell={() => "x"}
      />,
    );
    expect(container.querySelector("[data-day-grid-title]")).toBeNull();
    expect(container.querySelector("h2")).toBeNull();
    expect(container.querySelector("table")!.getAttribute("aria-label")).toBe(
      "Per persoon",
    );
  });
});
