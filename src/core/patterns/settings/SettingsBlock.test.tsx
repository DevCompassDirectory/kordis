// SettingsBlock (KORDIS-DESIGN 11.9) as every settings page uses it: blocks straight in the body of a card,
// the first on the padding of the card, the last ending on it, a line between them.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Switch } from "~/core/ui";
import { renderUi } from "~/test/render";
import { SettingsBlock } from "./SettingsBlock";

describe("SettingsBlock", () => {
  it("starts on the padding of the card and ends on it, with a line between the blocks", () => {
    const { container } = renderUi(
      <div>
        <SettingsBlock title="Wachtwoord" description="Kies een nieuw." />
        <SettingsBlock title="Taal" description="Nederlands." />
      </div>,
    );
    const blocks = [
      ...container.querySelectorAll<HTMLElement>("[data-settings-block]"),
    ];
    expect(blocks).toHaveLength(2);
    for (const block of blocks) {
      const classes = block.className.split(" ");
      expect(classes).toContain("first:pt-0");
      expect(classes).toContain("last:pb-0");
      expect(classes).toContain("last:border-b-0");
      expect(classes).toContain("border-b");
    }
  });

  it("takes a Switch without a visible label: the title names it, the switch keeps its name", () => {
    renderUi(
      <SettingsBlock
        title="Mail bij een melding"
        description="Je krijgt een mail als iemand op je wacht."
        control={
          <Switch
            name="mail"
            checked
            onChange={() => undefined}
            label="Mail bij een melding"
            hideLabel
          />
        }
      />,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Mail bij een melding" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("switch", { name: "Mail bij een melding" }),
    ).toBeChecked();
    expect(
      screen.getByText("Je krijgt een mail als iemand op je wacht.").className,
    ).toContain("text-text-secondary");
  });
});
