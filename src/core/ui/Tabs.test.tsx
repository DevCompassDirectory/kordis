// Tabs line in E (O.11): .tabs2 with the count as a soft Badge and aria-selected on the chosen one.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { Tabs } from "./Tabs";

describe("Tabs line in E", () => {
  it("the chosen tab is purple and bold with a line of 2, the count a soft Badge", () => {
    renderUi(
      <Tabs
        tabs={[
          { key: "open", label: "Open", count: 3 },
          { key: "klaar", label: "Klaar", count: 0 },
        ]}
        active="open"
        onChange={() => {}}
      />,
    );
    const open = screen.getByRole("tab", { name: /Open/ });
    expect(open).toHaveAttribute("aria-selected", "true");
    expect(open).toHaveClass("border-interactive", "font-semibold", "text-interactive", "text-[14px]");
    expect(open.querySelector(".bg-interactive-subtle")).toHaveTextContent("3");
    expect(screen.getByRole("tab", { name: /Klaar/ })).toHaveAttribute("aria-selected", "false");
  });
});
