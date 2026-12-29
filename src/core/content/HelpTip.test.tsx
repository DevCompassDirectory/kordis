// HelpTip (OMBOUWPLAN Deel A): InfoTip with Meer in Help, only when the article is in the register.
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "~/core/ui";
import { renderUi } from "~/test/render";
import { HelpTip } from "./HelpTip";

vi.mock("./helpIndex", () => ({
  helpPath: (article: string) => (article === "uitvragen" ? "/help/uitvragen" : null),
}));

describe("HelpTip", () => {
  it("an article not in the register gives no link", async () => {
    const { user } = renderUi(<HelpTip text="Uitleg" article="bestaat-niet" />);
    await user.click(screen.getByRole("button", { name: "Uitleg" }));
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("an article in the register gives Meer in Help in the same tab", async () => {
    const { user } = renderUi(<HelpTip text="Uitleg" article="uitvragen" />);
    await user.click(screen.getByRole("button", { name: "Uitleg" }));
    const link = screen.getByRole("link", { name: "Meer in Help ›" });
    expect(link).toHaveAttribute("href", "/help/uitvragen");
    expect(link).not.toHaveAttribute("target");
  });

  it("in a Modal the link opens in a new tab", async () => {
    const { user } = renderUi(
      <Modal open onClose={() => {}} title="Venster">
        <HelpTip text="Uitleg" article="uitvragen" />
      </Modal>,
    );
    await user.click(screen.getByRole("button", { name: "Uitleg", hidden: true }));
    expect(screen.getByRole("link", { name: "Meer in Help ›", hidden: true })).toHaveAttribute("target", "_blank");
  });
});
