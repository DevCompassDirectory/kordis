import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { hasFocusRing, renderUi } from "~/test/render";
import { List } from "./List";
import { ListGroup } from "./ListGroup";
import { ListRow } from "./ListRow";

function Bookings() {
  return (
    <List columns={["2fr", "1fr", "1fr", "auto"]} header={["Boeking", "Periode", "Tarief", "Dossier"]}>
      <ListGroup title="Augustus" count={2}>
        <ListRow primary="Mark de Wit" secondary={["17 – 19 aug", "€ 47,50"]} trailing="Concept" href="/start" />
        <ListRow primary="Sanne Bakker" secondary={["16 – 20 aug", "€ 52,00"]} trailing="Concept" />
      </ListGroup>
    </List>
  );
}

describe("List", () => {
  it("is one grid with the fixed columns from its props, and every row a subgrid of it, not flexbox", () => {
    const { container } = renderUi(<Bookings />);
    const list = container.querySelector("[data-list]") as HTMLElement;
    expect(list.style.getPropertyValue("--list-columns")).toBe("2fr 1fr 1fr auto");
    expect(list.className).toContain("sm:grid-cols-(--list-columns)");
    const row = screen.getByText("Sanne Bakker").parentElement!;
    expect(row.className).toContain("sm:grid-cols-subgrid");
    expect(row.className).not.toMatch(/(^| )flex( |$)/);
    expect(container.querySelector("[data-list-header]")!.className).toContain("sm:grid-cols-subgrid");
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
    expect(secondary.children[1]!.className).toContain("sm:before:content-none");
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
    expect(screen.getByRole("heading", { name: "Augustus 2" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});
