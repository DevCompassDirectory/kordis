import { screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Pill } from "./Pill";
import { SidePanel } from "./SidePanel";
import { SplitButton } from "./SplitButton";
import { Tooltip } from "./Tooltip";

describe("Pill", () => {
  it("never breaks and never shrinks: the text is cut instead", () => {
    renderUi(
      <Pill tone="brand" dot>
        Vraagt aandacht van de planner
      </Pill>,
    );
    const pill = screen
      .getByText("Vraagt aandacht van de planner")
      .closest("[data-pill]")!;
    expect(pill.className).toContain("whitespace-nowrap");
    expect(pill.className).toContain("flex-none");
    expect(pill.className).not.toMatch(/\bborder-(alert|outcome)/);
    expect(
      screen.getByText("Vraagt aandacht van de planner").className,
    ).toContain("truncate");
  });
});

describe("Badge", () => {
  it("shows nothing at zero, and 99+ above 99", () => {
    const { container, rerender } = renderUi(<Badge count={0} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Badge count={140} label="140 ongelezen" />);
    expect(screen.getByLabelText("140 ongelezen")).toHaveTextContent("99+");
  });
});

function PanelDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Persoon inhuren</Button>
      <SidePanel
        open={open}
        onClose={() => setOpen(false)}
        title="Persoon inhuren"
      >
        <input aria-label="Naam" />
      </SidePanel>
    </>
  );
}

describe("SidePanel", () => {
  it("puts the focus inside, closes with Escape and gives the focus back", async () => {
    const { user } = renderUi(<PanelDemo />);
    const opener = screen.getByRole("button", { name: "Persoon inhuren" });
    await user.click(opener);
    expect(
      screen.getByRole("dialog", { name: "Persoon inhuren" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Naam")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});

describe("Tooltip", () => {
  it("opens on focus and on hover, describes its button, and closes with Escape", async () => {
    const { user } = renderUi(
      <Tooltip content="16 nodig, 13 bezet">
        <button type="button">Bezetting</button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Bezetting" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await user.tab();
    expect(button).toHaveFocus();
    expect(screen.getByRole("tooltip")).toHaveTextContent("16 nodig, 13 bezet");
    expect(button).toHaveAccessibleDescription("16 nodig, 13 bezet");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    button.blur();
    await user.hover(button);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });
});

describe("SplitButton", () => {
  it("does the main action, and the arrow opens the other choices", async () => {
    const main = vi.fn();
    const other = vi.fn();
    const { user } = renderUi(
      <SplitButton
        label="Project toevoegen"
        onClick={main}
        items={[{ label: "Project hergebruiken", onSelect: other }]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Project toevoegen" }));
    expect(main).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Meer" }));
    await user.click(
      screen.getByRole("menuitem", { name: "Project hergebruiken" }),
    );
    expect(other).toHaveBeenCalledOnce();
  });
});
