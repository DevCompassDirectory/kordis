import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { hasFocusRing, renderUi } from "~/test/render";
import { Button } from "./Button";

describe("Button", () => {
  it("is reached with Tab, has the focus ring, and works with Enter and Space", async () => {
    const onClick = vi.fn();
    const { user } = renderUi(<Button onClick={onClick}>Opslaan</Button>);
    await user.tab();
    const button = screen.getByRole("button", { name: "Opslaan" });
    expect(button).toHaveFocus();
    expect(hasFocusRing(button)).toBe(true);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("is secondary unless said otherwise, and danger is never filled", () => {
    renderUi(
      <>
        <Button>Standaard</Button>
        <Button variant="danger">Verwijderen</Button>
      </>,
    );
    expect(
      screen.getByRole("button", { name: "Standaard" }).className,
    ).toContain("border-border-default");
    const danger = screen.getByRole("button", { name: "Verwijderen" });
    expect(danger.className).toContain("bg-transparent");
    expect(danger.className).not.toContain("bg-interactive");
  });

  it("loading also disables it, shows the spinner and is skipped by Tab", async () => {
    const onClick = vi.fn();
    const { user, container } = renderUi(
      <Button loading onClick={onClick}>
        Bezig
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Bezig" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-spinner]")).not.toBeNull();
    await user.tab();
    expect(button).not.toHaveFocus();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("with href is a link: a Kordis address in the router, an outside address as a plain link", async () => {
    const { user } = renderUi(
      <>
        <Button href="/start">Startpunt</Button>
        <Button href="https://example.com">Buiten</Button>
      </>,
    );
    await user.tab();
    expect(screen.getByRole("link", { name: "Startpunt" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Startpunt" })).toHaveAttribute(
      "href",
      "/start",
    );
    expect(screen.getByRole("link", { name: "Buiten" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
    expect(screen.getByRole("link", { name: "Buiten" })).not.toHaveAttribute(
      "target",
    );
  });

  it("can belong to a form it does not stand in, such as Opslaan in the footer of a Modal", () => {
    renderUi(
      <>
        <form id="invite-member" />
        <Button type="submit" form="invite-member">
          Uitnodigen
        </Button>
        <Button href="/start" form="invite-member">
          Naar het Startpunt
        </Button>
      </>,
    );
    const submit = screen.getByRole("button", { name: "Uitnodigen" });
    expect(submit).toHaveAttribute("form", "invite-member");
    expect((submit as HTMLButtonElement).form?.id).toBe("invite-member");
    expect(
      screen.getByRole("link", { name: "Naar het Startpunt" }),
    ).not.toHaveAttribute("form");
  });
});
