// YesNo (O.11): Ja, Nee and sometimes a third choice as one row, a radiogroup.
import { screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { YesNo } from "./YesNo";

function Demo({ start = null }: { start?: "yes" | "no" | "later" | null }) {
  const [value, setValue] = useState<"yes" | "no" | "later" | null>(start);
  return (
    <YesNo
      label="Opbouw zaterdag"
      value={value}
      onChange={setValue}
      options={[
        { value: "yes", label: "Ja", tone: "yes" },
        { value: "no", label: "Nee", tone: "no" },
        { value: "later", label: "Later", tone: "later" },
      ]}
    />
  );
}

describe("YesNo", () => {
  it("a click chooses: Ja purple, Nee grey, Later lila", async () => {
    const { user } = renderUi(<Demo />);
    const group = screen.getByRole("radiogroup", { name: "Opbouw zaterdag" });
    expect(group).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: "Ja" }));
    expect(screen.getByRole("radio", { name: "Ja" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Ja" })).toHaveClass("bg-interactive");
    await user.click(screen.getByRole("radio", { name: "Nee" }));
    expect(screen.getByRole("radio", { name: "Nee" })).toHaveClass("bg-text-secondary");
    expect(screen.getByRole("radio", { name: "Ja" })).toHaveAttribute("aria-checked", "false");
    await user.click(screen.getByRole("radio", { name: "Later" }));
    expect(screen.getByRole("radio", { name: "Later" })).toHaveClass("bg-accent-lila-solid");
  });

  it("Tab goes in at the chosen one and the arrows move the choice", async () => {
    const { user } = renderUi(<Demo start="no" />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Nee" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Later" })).toHaveAttribute("aria-checked", "true");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Later" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Ja" })).toHaveAttribute("aria-checked", "true");
  });
});
