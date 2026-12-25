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
        <AccordionItem title="Festival Noord" meta="10-06 tot en met 14-06" aside={<AccordionCount>1 wacht op jou</AccordionCount>}>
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
});
