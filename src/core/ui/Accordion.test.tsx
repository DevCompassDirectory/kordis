// Accordion (COMPONENTS, ARCHITECTUUR 3.102): a list where each item folds open.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Accordion, AccordionCount, AccordionItem } from "./Accordion";

describe("Accordion", () => {
  it("closed shows the title, the line under it and the aside; a click opens the details", async () => {
    const user = userEvent.setup();
    render(
      <Accordion>
        <AccordionItem
          title="Festival Noord"
          meta="10-06 tot en met 14-06"
          aside={<AccordionCount>1 wacht op jou</AccordionCount>}
        >
          <p>Plekken</p>
        </AccordionItem>
        <AccordionItem title="Beurs" defaultOpen>
          <p>Dossiers</p>
        </AccordionItem>
      </Accordion>,
    );
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    const first = items[0]!.querySelector("details")!;
    expect(first.open).toBe(false);
    expect(screen.getByText("1 wacht op jou")).toBeTruthy();
    await user.click(screen.getByText("Festival Noord"));
    expect(first.open).toBe(true);
    expect(items[1]!.querySelector("details")!.open).toBe(true);
  });

  it("flush leaves the open part without padding, so a List bare runs from edge to edge", () => {
    const { container } = render(
      <Accordion separate>
        <AccordionItem title="Plekken">
          <p>Details</p>
        </AccordionItem>
        <AccordionItem title="Afgewezen en geannuleerd" flush>
          <p>Rijen</p>
        </AccordionItem>
      </Accordion>,
    );
    const [padded, flush] = [
      ...container.querySelectorAll("[data-accordion-content]"),
    ];
    expect(padded!.className).toContain("px-4");
    expect(flush!.className).not.toMatch(/(^| )(px-4|pt-2|pb-4|sm:pl-10)( |$)/);
    expect(flush!.className).toContain("border-t");
  });

  it("keeps a count of a number on the title line at every width, and puts words under the title on a phone", () => {
    const { container } = render(
      <Accordion>
        <AccordionItem
          title="Eerder"
          aside={<AccordionCount>{3}</AccordionCount>}
        >
          <p>Rijen</p>
        </AccordionItem>
        <AccordionItem
          title="Festival Noord"
          aside={<AccordionCount>2 wachten op jou</AccordionCount>}
        >
          <p>Plekken</p>
        </AccordionItem>
        <AccordionItem title="Maandag" aside={<span>Kort</span>} asideInline>
          <p>Shifts</p>
        </AccordionItem>
        <AccordionItem
          title="Voorbeeldrollen"
          aside={<AccordionCount>10</AccordionCount>}
          asideInline={false}
        >
          <p>Rollen</p>
        </AccordionItem>
      </Accordion>,
    );
    const [count, words, short, off] = [
      ...container.querySelectorAll<HTMLElement>("[data-accordion-aside]"),
    ];
    // On the title line: the third column of the first row, at the right, with no sm: needed.
    for (const inline of [count!, short!]) {
      expect(inline.dataset.accordionAside).toBe("inline");
      expect(inline.className).toMatch(/(^| )col-start-3( |$)/);
      expect(inline.className).toMatch(/(^| )row-start-1( |$)/);
      expect(inline.className).toMatch(/(^| )justify-self-end( |$)/);
    }
    // Words, or a count turned off: under the title on a phone, on the right from 560 (unchanged).
    for (const under of [words!, off!]) {
      expect(under.dataset.accordionAside).toBe("");
      expect(under.className).toMatch(/(^| )col-start-2( |$)/);
      expect(under.className).toContain("sm:col-start-3");
      expect(under.className).toContain("sm:justify-self-end");
    }
  });
});

describe("Accordion in E (O.11)", () => {
  it("a tick in lead does not fold the row open, and stands outside the summary", async () => {
    const user = userEvent.setup();
    render(
      <Accordion variant="rows">
        <AccordionItem title="Zaterdag 17-01" lead={<input type="checkbox" aria-label="Zaterdag kiezen" />}>
          <p>Shifts</p>
        </AccordionItem>
      </Accordion>,
    );
    const tick = screen.getByRole("checkbox", { name: "Zaterdag kiezen" });
    const details = document.querySelector("details")!;
    expect(tick.closest("summary")).toBeNull();
    await user.click(tick);
    expect(tick).toBeChecked();
    expect(details.open).toBe(false);
    await user.click(screen.getByText("Zaterdag 17-01"));
    expect(details.open).toBe(true);
    expect(details).toHaveAttribute("open");
  });

  it("list has a head with the names of the columns and puts each cell in its column", () => {
    render(
      <Accordion
        variant="list"
        titleLabel="Project"
        template="minmax(0,1.6fr) 96px 150px"
        columns={[{ label: "Periode" }, { label: "Gevuld", tip: <span data-testid="tip">?</span> }]}
      >
        <AccordionItem title="Festival Zuid" cells={["17-01 tot 31-01", "9/15"]}>
          <p>Rollen</p>
        </AccordionItem>
      </Accordion>,
    );
    const head = document.querySelector("[data-accordion-head]")!;
    expect(head).toHaveTextContent("ProjectPeriodeGevuld?");
    expect(head).toHaveClass("sm:grid", "hidden");
    expect(screen.getByTestId("tip")).toBeTruthy();
    expect(document.querySelector("[data-accordion-list]")!.getAttribute("style")).toContain("minmax(0,1.6fr) 96px 150px");
    expect([...document.querySelectorAll("[data-accordion-cell]")].map((c) => c.textContent)).toEqual(["17-01 tot 31-01", "9/15"]);
  });

  it("rows colour only the title and the chevron on hover, without a sunken row", () => {
    render(
      <Accordion variant="rows">
        <AccordionItem title="Alexandra Vlad">
          <p>Namen</p>
        </AccordionItem>
      </Accordion>,
    );
    expect(document.querySelector("summary")!.className).not.toMatch(/hover:bg-surface-sunken/);
    expect(document.querySelector("[data-accordion-title]")).toHaveClass("group-hover:text-interactive", "font-[550]");
  });
});
