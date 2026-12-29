import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hasFocusRing, renderUi } from "~/test/render";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { List } from "./List";
import { ListGroup } from "./ListGroup";
import { ListRow } from "./ListRow";

function Bookings() {
  return (
    <List
      columns={["2fr", "1fr", "1fr", "auto"]}
      header={["Boeking", "Periode", "Tarief", "Dossier"]}
    >
      <ListGroup title="Augustus" count={2}>
        <ListRow
          primary="Mark de Wit"
          secondary={["17 – 19 aug", "€ 47,50"]}
          trailing="Concept"
          href="/start"
        />
        <ListRow
          primary="Sanne Bakker"
          secondary={["16 – 20 aug", "€ 52,00"]}
          trailing="Concept"
        />
      </ListGroup>
    </List>
  );
}

describe("List", () => {
  it("is one grid with the fixed columns from its props, and every row a subgrid of it, not flexbox", () => {
    const { container } = renderUi(<Bookings />);
    const list = container.querySelector("[data-list]") as HTMLElement;
    expect(list.style.getPropertyValue("--list-columns")).toBe(
      "2fr 1fr 1fr auto",
    );
    expect(list.className).toContain("sm:grid-cols-(--list-columns)");
    const row = screen.getByText("Sanne Bakker").parentElement!;
    expect(row.className).toContain("sm:grid-cols-subgrid");
    expect(row.className).not.toMatch(/(^| )flex( |$)/);
    expect(container.querySelector("[data-list-header]")!.className).toContain(
      "sm:grid-cols-subgrid",
    );
  });

  it("below 560 pixels a row is a stacked line: the header is hidden and the values are joined by a dot", () => {
    const { container } = renderUi(<Bookings />);
    const header = container.querySelector("[data-list-header]")!;
    expect(header.className).toMatch(/(^| )hidden( |$)/);
    expect(header.className).toContain("sm:grid");
    const secondary = container.querySelector("[data-list-secondary]")!;
    expect(secondary.className).toContain("row-start-2");
    expect(secondary.className).toContain("sm:contents");
    expect(secondary.children[1]!.className).toContain("before:content-['·']");
    expect(secondary.children[1]!.className).toContain(
      "sm:before:content-none",
    );
  });

  it("a row with href is one link, reached with Tab, with the focus ring", async () => {
    const { user } = renderUi(<Bookings />);
    await user.tab();
    const link = screen.getByRole("link", { name: /Mark de Wit/ });
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute("href", "/start");
    expect(hasFocusRing(link)).toBe(true);
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("a group has a heading with its count", () => {
    renderUi(<Bookings />);
    expect(
      screen.getByRole("heading", { name: "Augustus 2" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});

describe("ListRow columns", () => {
  afterEach(() => vi.restoreAllMocks());

  it("puts trailing in the last column, also when the row has fewer values than the List has columns", () => {
    const { container } = renderUi(
      <List columns={["minmax(0,1fr)", "auto", "auto", "auto"]}>
        <ListRow
          primary="Opbouw"
          secondary={["Podium Noord"]}
          trailing="Meer"
        />
      </List>,
    );
    const trailing = container.querySelector("[data-list-trailing]")!;
    expect(trailing).toHaveTextContent("Meer");
    expect(trailing.className).toContain("sm:-col-end-1");
    expect(trailing.className).toContain("sm:row-1");
  });

  it("in development says once per List that a row has more cells than columns, and lets trailing wrap instead of covering a value", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = renderUi(
      <List columns={["1fr", "auto"]}>
        <ListRow
          primary="Mark de Wit"
          secondary={["Geaccepteerd"]}
          trailing="Meer"
        />
        <ListRow
          primary="Sanne Bakker"
          secondary={["Geaccepteerd"]}
          trailing="Meer"
        />
      </List>,
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]![0]).toMatch(/3 cells .* 2 columns/);
    const trailing = container.querySelector("[data-list-trailing]")!;
    expect(trailing.className).not.toContain("sm:-col-end-1");
    expect(trailing.className).toContain("sm:row-span-1");
  });

  it("says nothing when every cell has a column", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    renderUi(<Bookings />);
    expect(error).not.toHaveBeenCalled();
  });
});

describe("ListRow lead", () => {
  function People() {
    return (
      <List columns={["minmax(0,1fr)", "auto", "auto"]}>
        <ListRow
          lead={<Avatar name="Mark de Wit" />}
          primary="Mark de Wit"
          secondary={["Geaccepteerd"]}
          trailing="Meer"
          stackOnPhone
        />
        <ListRow
          lead={<Avatar name="Sanne Bakker" />}
          primary="Sanne Bakker"
          trailing="Meer"
        />
      </List>
    );
  }

  it("has a column of its own before primary, inside the first column of the List", () => {
    const { container } = renderUi(<People />);
    const lead = container.querySelector("[data-list-lead]")!;
    expect(lead.className).toContain("sm:col-start-1");
    expect(lead.className).toContain("sm:grid-cols-[auto_minmax(0,1fr)]");
    expect(lead.children[0]).toHaveTextContent("MW");
    expect(lead.children[0]!.className).toContain("col-start-1");
    expect(lead.children[1]).toHaveTextContent("Mark de Wit");
    expect(lead.children[1]!.className).toContain("col-start-2");
  });

  it("below 560 pixels starts the values and trailing under the name, not under the avatar, with trailing on a line of its own", () => {
    const { container } = renderUi(<People />);
    const [first, second] = [...container.querySelectorAll("li > div")];
    expect(first!.className).toContain("grid-cols-[auto_minmax(0,1fr)]");
    const secondary = first!.querySelector("[data-list-secondary]")!;
    expect(secondary.className).toContain("col-start-2");
    expect(secondary.className).toContain("row-start-2");
    const trailing = first!.querySelector("[data-list-trailing]")!;
    expect(trailing.className).toContain("col-start-2");
    expect(trailing.className).toContain("row-start-3");
    expect(trailing.className).toContain("justify-self-start");
    // Without values, trailing comes right under the name.
    expect(second!.querySelector("[data-list-trailing]")!.className).toContain(
      "row-start-2",
    );
  });
});

describe("List stackBelow", () => {
  function Wide({ stackBelow }: { stackBelow?: "sm" | "lg" }) {
    return (
      <List
        columns={[
          "minmax(13rem,1.4fr)",
          "minmax(0,1fr)",
          "minmax(0,1fr)",
          "auto",
        ]}
        header={["Naam", "Paspoort", "Laatste klus", ""]}
        stackBelow={stackBelow}
      >
        <ListRow
          lead={<Avatar name="Mark de Wit" />}
          primary="Mark de Wit"
          secondary={["Deelt zijn paspoort", "18-01-2027"]}
          trailing="Meer"
          stackOnPhone
        />
        <ListRow
          primary="Sanne Bakker"
          secondary={["Deelt zijn paspoort", "18-01-2027"]}
        />
      </List>
    );
  }

  /** Every class of the List, its header, its rows and their cells. */
  const classes = (root: Element) =>
    [root, ...root.querySelectorAll("*")]
      .flatMap((element) => element.className.toString().split(/\s+/))
      .filter(Boolean);

  it("lg keeps the stacked phone layout up to 1100 pixels: every grid class starts at lg, none at sm", () => {
    const { container } = renderUi(<Wide stackBelow="lg" />);
    const list = container.querySelector<HTMLElement>("[data-list]")!;
    expect(list.dataset.listStack).toBe("lg");
    expect(list.className).toContain("lg:grid-cols-(--list-columns)");
    expect(container.querySelector("[data-list-header]")!.className).toContain(
      "lg:grid-cols-subgrid",
    );
    const all = classes(list);
    expect(all.filter((name) => name.startsWith("sm:"))).toEqual([]);
    for (const name of [
      "lg:grid",
      "lg:col-span-full",
      "lg:grid-cols-subgrid",
      "lg:contents",
      "lg:row-start-1",
      "lg:before:content-none",
      "lg:-col-end-1",
      "lg:row-1",
      "lg:col-start-1",
    ])
      expect(all).toContain(name);
    // Stacked, the values and trailing still start under the name, as on a phone.
    const secondary = list.querySelector("[data-list-secondary]")!;
    expect(secondary.className).toContain("col-start-2");
    expect(secondary.className).toContain("row-start-2");
  });

  it("sm, the default, is the grid from 560 pixels as before, without a single lg class", () => {
    const { container } = renderUi(<Wide />);
    const list = container.querySelector<HTMLElement>("[data-list]")!;
    expect(list.dataset.listStack).toBeUndefined();
    expect(list.className).toContain("sm:grid-cols-(--list-columns)");
    const all = classes(list);
    expect(all.filter((name) => name.startsWith("lg:"))).toEqual([]);
    expect(all).toContain("sm:-col-end-1");
  });
});

describe("ListRow empty values", () => {
  it("keep their column in the grid, and are left out of the stacked line, so they leave no dot or gap", () => {
    const { container, rerender } = renderUi(
      <List columns={["minmax(0,1fr)", "auto", "auto", "auto"]}>
        <ListRow
          primary="Mark de Wit"
          secondary={["Deelt zijn paspoort", "", "18-01-2027"]}
        />
      </List>,
    );
    const values = () => [
      ...container.querySelector("[data-list-secondary]")!.children,
    ];
    expect(values()).toHaveLength(3);
    expect(values()[1]).toBeEmptyDOMElement();
    expect(values()[1]!.className).toContain("max-sm:empty:hidden");
    rerender(
      <MemoryRouter>
        <List
          columns={["minmax(0,1fr)", "auto", "auto", "auto"]}
          stackBelow="lg"
        >
          <ListRow
            primary="Mark de Wit"
            secondary={["Deelt zijn paspoort", "", "18-01-2027"]}
          />
        </List>
      </MemoryRouter>,
    );
    expect(values()[1]!.className).toContain("max-lg:empty:hidden");
    expect(values()[1]!.className).not.toContain("max-sm:");
  });
});

describe("ListGroup", () => {
  afterEach(() => vi.restoreAllMocks());

  it("in development says when it stands outside a List", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    renderUi(
      <ListGroup title="Ingehuurd" count={1}>
        <ListRow primary="Mark de Wit" />
      </ListGroup>,
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]![0]).toMatch(/outside a List/);
  });
});

describe("ListRow with an action", () => {
  it("keeps the row a link over its whole width, with the control above it and never inside the link", () => {
    renderUi(
      <List columns={["1fr", "1fr", "auto"]}>
        <ListRow
          primary="Mark de Wit"
          secondary={["Zwolle"]}
          href="/netwerk/c1"
          action={<button type="button">Markeren als favoriet</button>}
        />
      </List>,
    );
    const link = screen.getByRole("link", { name: "Mark de Wit" });
    const button = screen.getByRole("button", {
      name: "Markeren als favoriet",
    });
    expect(link.contains(button)).toBe(false);
    expect(link.className).toContain("after:inset-0");
    expect(
      (button.closest("[data-list-trailing]") as HTMLElement).className,
    ).toContain("z-[1]");
  });
});

describe("ListRow in E (O.9)", () => {
  function Rows() {
    return (
      <List columns={["minmax(0,1fr)", "auto", "auto"]} bare>
        <ListRow
          primary="Een heel lange naam van een project dat nooit op een regel past, ook niet op een brede laptop"
          aside={{ strong: "vr 12 juni", muted: "08:00 tot 17:00" }}
          trailing={<Button variant="secondary" size="sm">Bekijk</Button>}
        />
        <ListRow primary="Kort" trailing={<Button variant="secondary" size="sm">Tekenen</Button>} />
      </List>
    );
  }

  it("cuts a long name off after two lines and keeps the label and the button in place, at least 104 wide", () => {
    renderUi(<Rows />);
    const name = screen.getByText(/Een heel lange naam/);
    expect(name).toHaveClass("line-clamp-2", "min-w-0");
    const trailing = [...document.querySelectorAll("[data-list-trailing]")];
    expect(trailing).toHaveLength(2);
    for (const cell of trailing) {
      expect(cell).toHaveClass("flex-none");
      expect(cell.className).toContain("[&>[data-button]]:min-w-[104px]");
      expect(cell.querySelector("[data-button]")).not.toBeNull();
    }
  });

  it("aside is two lines, a strong part and a grey part, in a column of its own", () => {
    renderUi(<Rows />);
    const aside = document.querySelector("[data-list-aside]")!;
    const [strong, muted] = aside.querySelectorAll("span");
    expect(strong).toHaveTextContent("vr 12 juni");
    expect(strong).toHaveClass("font-strong");
    expect(muted).toHaveTextContent("08:00 tot 17:00");
    expect(muted).toHaveClass("text-text-muted");
    expect(aside.className).toContain("sm:justify-self-end");
  });

  it("a row is 13 20 from a laptop with a faint line, and the title 14,5 in weight 550", () => {
    renderUi(<Rows />);
    const li = document.querySelector("[data-list] li")!;
    expect(li).toHaveClass("border-border-faint");
    expect(screen.getByText("Kort")).toHaveClass("text-[14.5px]", "font-strong");
    expect(screen.getByText("Kort").parentElement!.className).toContain("sm:py-[13px]");
  });
});
