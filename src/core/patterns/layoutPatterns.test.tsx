// The patterns of D.6 (KORDIS-DESIGN 11): an overview, a detail page, a settings block and the month grid.
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "~/core/ui";
import { renderUi } from "~/test/render";
import { MonthGrid } from "./calendar/MonthGrid";
import { DetailHeader } from "./detail/DetailHeader";
import { DetailLayout } from "./detail/DetailLayout";
import { PropertiesPanel } from "./detail/PropertiesPanel";
import { StatCard, StatRow } from "./overview/StatCard";
import { SettingsBlock } from "./settings/SettingsBlock";

describe("StatCard and StatRow", () => {
  it("with a ? the label is the link, and the ? stands beside it", () => {
    renderUi(<StatCard label="Dossiers" value="4" href="/dossiers" tip={<button type="button">?</button>} />);
    expect(screen.getByRole("link", { name: "Dossiers" }).getAttribute("href")).toBe("/dossiers");
    expect(screen.getByRole("button").closest("a")).toBeNull();
  });

  it("shows the label and the number, two by two and four on a laptop, and links when it has an address", () => {
    const { container } = renderUi(
      <StatRow>
        <StatCard label="Lopende projecten" value="4" note="2 deze week" />
        <StatCard label="Open plekken" value="7" href="/projecten" />
      </StatRow>,
    );
    const row = container.querySelector("[data-stat-row]")!;
    expect(row.className).toContain("grid-cols-2");
    expect(row.className).toContain("min-[68.75rem]:grid-cols-4");
    // The three lines sit on the rows of the StatRow, so a label over two lines moves no number (O.41).
    for (const card of row.querySelectorAll("[data-stat]")) {
      expect(card.className).toContain("row-span-3");
      expect(card.className).toContain("grid-rows-subgrid");
      expect(card.children).toHaveLength(3);
    }
    expect(screen.getByText("2 deze week")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Open plekken/ }).getAttribute("href")).toBe("/projecten");
  });
});

describe("DetailHeader and DetailLayout", () => {
  it("shows the letters of the name on the tile, and puts the properties under the work on a phone", () => {
    const { container } = renderUi(
      <DetailLayout aside={<p>Eigenschappen</p>}>
        <DetailHeader name="Andre Rieu, Maastricht" stand={<span>Lopend</span>} />
      </DetailLayout>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Andre Rieu, Maastricht" })).toBeTruthy();
    expect(container.querySelector("[data-detail-header] [aria-hidden]")!.textContent).toBe("AR");
    const layout = container.querySelector("[data-detail-layout]")!;
    expect(layout.className).toContain("grid-cols-[minmax(0,1fr)]");
    expect(layout.className).toContain("lg:grid-cols-[minmax(0,1fr)_260px]");
    expect(layout.querySelector("aside")!.className).not.toContain("order");
  });

  it("puts the properties above the work below lg with asideFirstOnPhone, and keeps the work first in the page", () => {
    const { container } = renderUi(
      <DetailLayout aside={<p>Contact</p>} asideFirstOnPhone>
        <p>Werk</p>
      </DetailLayout>,
    );
    const layout = container.querySelector("[data-detail-layout]")!;
    const aside = layout.querySelector("aside")!;
    expect(aside.className).toContain("max-lg:order-first");
    expect(layout.firstElementChild).toHaveTextContent("Werk");
  });
});

describe("PropertiesPanel", () => {
  it("folds a block away, and shows Wijzigen only where you may change it", async () => {
    const onEdit = vi.fn();
    const { user, container } = renderUi(
      <PropertiesPanel
        blocks={[
          {
            key: "plaats",
            title: "Waar",
            rows: [{ label: "Plaats", value: "MECC, Maastricht" }],
            onEdit,
          },
          {
            key: "klant",
            title: "Opdrachtgever",
            rows: [{ label: "Naam", value: "Podium Noord" }],
          },
        ]}
      />,
    );
    expect(screen.getAllByRole("button", { name: /Wijzigen/ })).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: /Wijzigen.*Waar/ }));
    expect(onEdit).toHaveBeenCalledOnce();
    const first = container.querySelector("details")!;
    expect(first.open).toBe(true);
    await user.click(screen.getByText("Waar"));
    expect(first.open).toBe(false);
  });

  it("keeps a label column of 96 pixels by default, and with labelWidth auto as wide as the labels up to 96", () => {
    const block = {
      key: "contact",
      title: "Contact",
      rows: [
        { label: "E-mail", value: "info@meers-eventsupport.nl" },
        { label: "Telefoon", value: "06 12345678" },
      ],
    };
    const fixed = renderUi(<PropertiesPanel blocks={[block]} />);
    const fixedList = fixed.container.querySelector("dl")!;
    expect(fixedList.className).toContain("grid-cols-[minmax(0,96px)_minmax(0,1fr)]");
    const auto = renderUi(<PropertiesPanel blocks={[block]} labelWidth="auto" />);
    const autoList = auto.container.querySelector("dl")!;
    expect(autoList.className).toContain("grid-cols-[fit-content(96px)_minmax(0,1fr)]");
    expect(autoList.className).not.toContain("minmax(0,96px)");
  });
});

describe("SettingsBlock", () => {
  it("puts the control next to the text, and under it on a phone", () => {
    const { container } = renderUi(
      <SettingsBlock title="Mail bij een melding" description="Je krijgt een mail." control={<button type="button">Aan</button>} />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Mail bij een melding" })).toBeTruthy();
    const row = container.querySelector("[data-settings-block] > div")!;
    expect(row.className).toContain("flex-col");
    expect(row.className).toContain("sm:flex-row");
    // With an explanation the control lines up with the title.
    expect(row.className).toContain("sm:items-start");
  });

  it("centres a title without an explanation on its control", () => {
    const { container } = renderUi(<SettingsBlock title="Wachtwoord" control={<button type="button">Wijzigen</button>} />);
    const row = container.querySelector("[data-settings-block] > div")!;
    expect(row.className).toContain("sm:items-center");
    expect(row.className).not.toContain("items-start");
  });

  it("keeps a small control beside the title on a phone too with inline", () => {
    const { container } = renderUi(
      <>
        <SettingsBlock title="Mail bij een melding" description="Je krijgt een mail." control={<button type="button">Aan</button>} inline />
        <SettingsBlock title="Altijd per mail" control={<button type="button">Aan</button>} inline />
      </>,
    );
    const [withText, alone] = [...container.querySelectorAll("[data-settings-block] > div")].map((row) => row.className.split(" "));
    expect(withText).toContain("flex-row");
    expect(withText).not.toContain("flex-col");
    expect(withText).toContain("items-start");
    expect(alone).toContain("flex-row");
    expect(alone).toContain("items-center");
  });
});

describe("MonthGrid", () => {
  it("marks today, darkens the weekend, mutes another month and places the bars", () => {
    const week = ["2027-01-25", "2027-01-26", "2027-01-27", "2027-01-28", "2027-01-29", "2027-01-30", "2027-01-31"];
    const next = ["2027-02-01", "2027-02-02", "2027-02-03", "2027-02-04", "2027-02-05", "2027-02-06", "2027-02-07"];
    const { container } = renderUi(
      <MonthGrid
        month="2027-01"
        weeks={[week, next]}
        today="2027-01-27"
        bars={(w) =>
          w[0] === week[0]
            ? [
                {
                  key: "a",
                  start: 1,
                  span: 3,
                  lane: 0,
                  children: <span>Opbouw</span>,
                },
              ]
            : []
        }
      />,
    );
    expect(container.querySelector("[aria-current='date']")!.textContent).toBe("27");
    expect(container.querySelectorAll("[data-week='2027-01-25'] [data-weekend]")).toHaveLength(2);
    const feb = [...container.querySelectorAll("[data-week='2027-02-01'] span")].find((s) => s.textContent === "1")!;
    expect(feb.className).toContain("text-text-muted");
    const bar = screen.getByText("Opbouw").parentElement!;
    expect(bar.style.gridColumn).toBe("2 / span 3");
  });
});

describe("EmptyState with points and a sketch", () => {
  it("lists what a module does, and puts the sketch beside the text", () => {
    const { container } = renderUi(<EmptyState title="Planning staat uit" points={["Dagen en shifts", "Je team per dag"]} sketch={<div data-sketch="" />} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(container.querySelector("[data-sketch]")!.parentElement!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("[data-state='empty']")!.className).toContain("md:grid-cols-");
  });
});
