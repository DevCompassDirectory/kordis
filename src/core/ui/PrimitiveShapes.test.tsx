// The shape of the primitives where a page depends on it (redesign round two): the Modal title and its
// column, a Pill without an outline, a notice whose action drops under the sentence, line tabs that fit at
// 375 pixels, an amount that fills its cell, and what the index exports.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { AmountInput } from "./AmountInput";
import { Button } from "./Button";
import { Field } from "./Field";
import * as ui from "./index";
import type { DropdownItem, ListStack } from "./index";
import { InlineNotice } from "./InlineNotice";
import { Modal } from "./Modal";
import { Pill } from "./Pill";
import { SidePanel } from "./SidePanel";
import { Tabs } from "./Tabs";

const word = (name: string) => new RegExp(`(^| )${escape(name)}( |$)`);
function escape(name: string) {
  return name.replace(/[[\]().*+?^$|\\]/g, "\\$&");
}

describe("Modal", () => {
  it("has a title of 16/24 semibold in E, never 17 (O.10)", () => {
    renderUi(
      <Modal open onClose={() => {}} title="Project archiveren">
        <p>Het project gaat naar het archief.</p>
      </Modal>,
    );
    const title = screen.getByRole("heading", { name: "Project archiveren" });
    expect(title.className).toMatch(word("text-[16px]"));
    expect(title.className).toMatch(word("leading-6"));
    expect(title.className).toMatch(word("font-semibold"));
    expect(title.className).not.toContain("17px");
  });

  it("open, it is a column: the body scrolls and the footer stays in view, also as a side panel on a phone", () => {
    renderUi(
      <SidePanel
        open
        onClose={() => {}}
        title="Afspraak met Meers"
        footer={<Button>Afspraak beeindigen</Button>}
      >
        <p>Periode</p>
      </SidePanel>,
    );
    const dialog = screen.getByRole("dialog", { name: "Afspraak met Meers" });
    // Only open: a closed dialog keeps the display:none of the browser.
    expect(dialog.className).toMatch(word("open:flex"));
    expect(dialog.className).toMatch(word("open:flex-col"));
    expect(dialog.className).not.toMatch(word("flex"));
    expect(dialog.className).toMatch(word("h-dvh"));
    expect(dialog.className).not.toContain("overflow-y-auto");
    const body = dialog.querySelector("[data-modal-body]")!;
    expect(body.className).toMatch(word("flex-auto"));
    expect(body.className).toMatch(word("min-h-0"));
    expect(body.className).toMatch(word("overflow-y-auto"));
    expect(body.className).not.toContain("min-h-[calc");
    const footer = dialog.querySelector("[data-modal-footer]")!;
    expect(footer.className).toMatch(word("shrink-0"));
    expect(footer).toHaveTextContent("Afspraak beeindigen");
  });
});

describe("Pill", () => {
  it("neutral has a faint inner line, brand and alert have none (O.6)", () => {
    renderUi(
      <>
        <Pill>Concept</Pill>
        <Pill tone="brand">Loopt</Pill>
        <Pill tone="alert">Te laat</Pill>
      </>,
    );
    expect(screen.getByText("Concept").closest("[data-pill]")!.className).toMatch(word("border-border-faint"));
    for (const name of ["Loopt", "Te laat"]) {
      const pill = screen.getByText(name).closest("[data-pill]")!;
      expect(pill.className).toMatch(word("border-transparent"));
      expect(pill.className).not.toMatch(/\bborder-border-/);
    }
  });

});

describe("InlineNotice", () => {
  it("gives the sentence a basis of 16rem, so an action drops under it on a phone instead of squeezing it", () => {
    renderUi(
      <InlineNotice
        title="Je hebt getekend"
        body="Bewaar het document met het bewijsblad."
        action={<Button size="sm">Document bewaren</Button>}
      />,
    );
    const block = screen.getByText("Je hebt getekend").parentElement!;
    expect(block.className).toMatch(word("flex-[1_1_16rem]"));
    expect(block.className).toMatch(word("min-w-0"));
    expect(block.parentElement!.className).toMatch(word("flex-wrap"));
  });
});

describe("Tabs", () => {
  it("line tabs have 10 pixels on each side on a phone and 12 from 560, so three fit at 375", () => {
    renderUi(
      <Tabs
        tabs={[
          { key: "mij", label: "Wacht op mij" },
          { key: "ander", label: "Wacht op een ander" },
          { key: "getekend", label: "Getekend", count: 3 },
        ]}
        active="mij"
        onChange={() => {}}
      />,
    );
    for (const tab of screen.getAllByRole("tab")) {
      expect(tab.className).toMatch(word("px-2.5"));
      expect(tab.className).toMatch(word("sm:px-3"));
      expect(tab.className).not.toMatch(word("px-3"));
    }
  });

  it("segmented tabs are the subtab of E: 14 on each side, a line of 2 under them, the chosen one light purple", () => {
    renderUi(
      <Tabs
        variant="segmented"
        tabs={[
          { key: "dag", label: "Per dag" },
          { key: "persoon", label: "Per persoon" },
        ]}
        active="dag"
        onChange={() => {}}
      />,
    );
    for (const tab of screen.getAllByRole("tab")) {
      expect(tab.className).toMatch(word("px-3.5"));
      expect(tab.className).toMatch(word("border-b-2"));
    }
    expect(screen.getByRole("tab", { name: "Per dag" })).toHaveClass("bg-surface-tint-strong", "border-interactive");
  });
});

describe("AmountInput", () => {
  it("fills its cell like NumberInput and DateInput, with no fixed width", () => {
    renderUi(
      <Field label="Bedrag">
        <AmountInput name="amount" value={4750} onChange={() => {}} />
      </Field>,
    );
    const wrapper = screen.getByLabelText("Bedrag").parentElement!;
    expect(wrapper.className).not.toMatch(/max-w-/);
  });
});

describe("index", () => {
  it("exports useTabOverflow, and the types DropdownItem and ListStack", () => {
    expect(typeof ui.useTabOverflow).toBe("function");
    const item: DropdownItem = { label: "Archiveren", onSelect: () => {} };
    const stack: ListStack = "lg";
    expect(item.label).toBe("Archiveren");
    expect(stack).toBe("lg");
  });
});
