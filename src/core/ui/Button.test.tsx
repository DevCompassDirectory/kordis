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

  it("is secondary unless said otherwise, and danger is filled red (O.6)", () => {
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
    expect(danger.className).toContain("bg-danger-fg");
    expect(danger.className).toContain("text-on-interactive");
  });

  it("has the sizes of E: sm 30, md 36, lg 40 and xl 46 for the site", () => {
    renderUi(
      <>
        <Button size="sm">Klein</Button>
        <Button>Midden</Button>
        <Button size="lg">Groot</Button>
        <Button size="xl">Site</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Klein" }).className).toContain("h-[30px]");
    expect(screen.getByRole("button", { name: "Midden" }).className).toContain("h-9");
    expect(screen.getByRole("button", { name: "Groot" }).className).toContain("h-10");
    const xl = screen.getByRole("button", { name: "Site" }).className;
    expect(xl).toContain("h-[46px]");
    expect(xl).toContain("rounded-lg");
    expect(xl).toContain("font-semibold");
  });

  it("link and link-muted are text only, without a border of their own or a fixed height", () => {
    renderUi(
      <>
        <Button variant="link">+ Rol</Button>
        <Button variant="link-muted">Alles gelezen</Button>
        <Button variant="link" href="/projecten">Naar projecten</Button>
      </>,
    );
    const link = screen.getByRole("button", { name: "+ Rol" }).className;
    expect(link).toContain("text-interactive");
    expect(link).toContain("px-0");
    expect(link).not.toContain("h-9");
    expect(screen.getByRole("button", { name: "Alles gelezen" }).className).toContain("text-text-secondary");
    expect(screen.getByRole("link", { name: "Naar projecten" }).className).toContain("no-underline");
  });

  it("primary has no shadow, and disabled dims to 0.45", () => {
    renderUi(<Button variant="primary" disabled>Uit</Button>);
    const button = screen.getByRole("button", { name: "Uit" });
    expect(button.className).not.toMatch(/shadow/);
    expect(button.className).toContain("disabled:opacity-45");
    expect((button as HTMLButtonElement).disabled).toBe(true);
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
