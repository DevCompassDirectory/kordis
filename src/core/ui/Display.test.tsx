import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { hasFocusRing, renderUi } from "~/test/render";
import { Avatar, initials } from "./Avatar";
import { Card } from "./Card";
import { DefinitionRow } from "./DefinitionRow";
import { EmptyState } from "./EmptyState";
import { Disclosure } from "./Disclosure";
import { InlineNotice } from "./InlineNotice";
import { Skeleton } from "./Skeleton";
import { Button } from "./Button";

describe("Card and DefinitionRow", () => {
  it("a card has its title as a heading, and the action in it is reached with Tab", async () => {
    const { user } = renderUi(
      <Card
        title="Boeking"
        action={<Button size="sm">Bewerken</Button>}
        footer={<Button>Naar het dossier</Button>}
      >
        <dl>
          <DefinitionRow label="Persoon">Mark de Wit</DefinitionRow>
        </dl>
      </Card>,
    );
    expect(
      screen.getByRole("heading", { name: "Boeking" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("term")).toHaveTextContent("Persoon");
    expect(screen.getByRole("definition")).toHaveTextContent("Mark de Wit");
    await user.tab();
    expect(screen.getByRole("button", { name: "Bewerken" })).toHaveFocus();
    await user.tab();
    expect(
      screen.getByRole("button", { name: "Naar het dossier" }),
    ).toHaveFocus();
  });

  it("is the card of the Startpunt: a header band, a count in the heading, and a footer under a line", () => {
    const { container } = renderUi(
      <Card title="Klussen bij jullie" count={3} footer={<span>Meer</span>}>
        <p>Inhoud</p>
      </Card>,
    );
    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading).toHaveTextContent("Klussen bij jullie 3");
    expect(heading.querySelector("[data-card-count]")).toHaveClass(
      "text-text-muted",
      "tabular-nums",
    );
    // E (O.9): round 14, a thin line, no shadow; header 16 20, body 18 20, 14 16 on a phone.
    const card = container.querySelector("[data-card]")!;
    expect(card).toHaveClass("rounded-xl", "border-border-subtle", "bg-surface");
    expect(card.className).not.toMatch(/shadow/);
    expect(container.querySelector("header")).toHaveClass("px-4", "py-3.5", "sm:px-5", "sm:py-4", "border-b");
    expect(heading).toHaveClass("text-[15.5px]", "font-head");
    expect(container.querySelector("[data-card-body]")).toHaveClass("px-4", "sm:px-5", "sm:py-[18px]");
    expect(container.querySelector("footer")).toHaveClass(
      "px-4",
      "py-2.5",
      "border-t",
    );
    // Not a named region unless asked, so a wrapper with its own name is not named twice.
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("can be an h2 and a named region, and flush lets the rows run to the edge", () => {
    const { container } = renderUi(
      <Card title="Komende projecten" as="h2" region flush>
        <ul>
          <li>Andre Rieu</li>
        </ul>
      </Card>,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Komende projecten" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Komende projecten" }),
    ).toBeInTheDocument();
    const body = container.querySelector("[data-card-body]")!;
    expect(body).not.toHaveClass("px-4");
    expect(body).toHaveClass("overflow-hidden", "rounded-b-[13px]");
  });

  it("has a ? after the title, outside the heading, with the action still on the right (O.9)", () => {
    const { container } = renderUi(
      <Card title="Wat op je wacht" count={2} tip={<button type="button" aria-label="Uitleg">?</button>} action={<a href="/x">Alles</a>}>
        <p>Inhoud</p>
      </Card>,
    );
    const heading = screen.getByRole("heading", { name: "Wat op je wacht 2" });
    expect(heading).not.toHaveClass("grow");
    const tip = container.querySelector("[data-card-tip]")!;
    expect(tip).toHaveClass("grow");
    expect(heading.nextElementSibling).toBe(tip);
    expect(within(tip as HTMLElement).getByRole("button", { name: "Uitleg" })).toBeTruthy();
  });
});

describe("EmptyState line and InlineNotice in E (O.9)", () => {
  it("line is a calm sentence in a card, not the large empty state", () => {
    const { container } = renderUi(<EmptyState variant="line" title="Hier wacht nu niets" />);
    const empty = container.querySelector("[data-state=empty]")!;
    expect(empty).toHaveAttribute("data-variant", "line");
    expect(empty).not.toHaveClass("text-center");
    expect(screen.getByText("Hier wacht nu niets")).toHaveClass("text-[13.5px]", "text-text-secondary");
  });

  it("info is the soft purple strip with the action on the right; highlight a soft line", () => {
    const { container } = renderUi(
      <>
        <InlineNotice variant="info" title="Festival Zuid heeft nog 6 open plekken" action={<button type="button">Uitvragen</button>} />
        <InlineNotice variant="highlight" title="Dit geldt voor alle dagen" />
      </>,
    );
    const [info, highlight] = container.querySelectorAll("[data-variant]");
    expect(info).toHaveClass("border-border-tint", "bg-surface-tint", "rounded-[12px]");
    expect(highlight).toHaveClass("bg-interactive-subtle", "rounded-[8px]");
  });
});

describe("Disclosure", () => {
  // Enter and Space on a summary are native browser behaviour that happy-dom does not have;
  // they are checked in a real browser on /_dev/ui (ARCHITECTUUR 3.15). Here: a click.
  it("is reached with Tab, has the focus ring, and opens and shuts", async () => {
    const { user, container } = renderUi(
      <Disclosure summary="Bekijk de onderbouwing">De werktijden</Disclosure>,
    );
    const details = container.querySelector("details")!;
    expect(details.open).toBe(false);
    await user.tab();
    const summary = container.querySelector("summary")!;
    expect(summary).toHaveFocus();
    expect(hasFocusRing(summary)).toBe(true);
    await user.click(summary);
    expect(details.open).toBe(true);
    await user.click(summary);
    expect(details.open).toBe(false);
  });

  it("can start open", () => {
    const { container } = renderUi(
      <Disclosure summary="Afgewezen" defaultOpen>
        Twee personen
      </Disclosure>,
    );
    expect(container.querySelector("details")!.open).toBe(true);
  });

  it("keeps the colour of the text around it, and flush drops the indent under the chevron", () => {
    const { container } = renderUi(
      <>
        <Disclosure summary="Waarom vragen we dit">Omdat het telt.</Disclosure>
        <Disclosure summary="Hoe het werkt" flush>
          Zo werkt het.
        </Disclosure>
      </>,
    );
    const [indented, flush] = [
      ...container.querySelectorAll("[data-disclosure-content]"),
    ];
    expect(indented!.className).not.toContain("text-text-secondary");
    expect(indented!.className).toContain("pl-5");
    expect(flush!.className).not.toContain("pl-5");
  });
});

describe("InlineNotice", () => {
  it("is neutral or alert, and never green", () => {
    const { container } = renderUi(
      <>
        <InlineNotice title="Twee certificaten verlopen" />
        <InlineNotice
          variant="alert"
          title="Termijn verstreken"
          body="Stuur een herinnering."
        />
      </>,
    );
    const notices = container.querySelectorAll("[data-variant]");
    expect(notices[0]!.className).toContain("border-border-subtle");
    expect(notices[1]!.className).toContain("border-alert-br");
    for (const notice of notices)
      expect(notice.className).not.toMatch(/outcome|independent|green/);
    expect(screen.getByText("Stuur een herinnering.")).toBeInTheDocument();
  });

  it("the action in it is reached with Tab", async () => {
    const { user } = renderUi(
      <InlineNotice
        title="Niet geladen"
        action={<Button>Probeer het opnieuw</Button>}
      />,
    );
    await user.tab();
    expect(
      screen.getByRole("button", { name: "Probeer het opnieuw" }),
    ).toHaveFocus();
  });
});

describe("Avatar", () => {
  it("shows the first letters of the first and the last word", () => {
    expect(initials("Mark de Wit")).toBe("MW");
    expect(initials("youssef")).toBe("Y");
    expect(initials("  ")).toBe("");
  });

  it("is hidden from a screen reader and takes no focus, because the name stands next to it", async () => {
    const { user, container } = renderUi(
      <>
        <Avatar name="Sanne Bakker" />
        <Avatar name="Sanne Bakker" src="/foto.jpg" />
      </>,
    );
    for (const avatar of container.querySelectorAll("span, img"))
      expect(avatar).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    await user.tab();
    expect(document.body).toHaveFocus();
  });
});

describe("Skeleton", () => {
  it("is aria-busy, its shapes say nothing, and it takes no focus", async () => {
    const { user, container } = renderUi(<Skeleton shape="row" count={3} />);
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
    const shapes = container.querySelectorAll("[data-skeleton='row']");
    expect(shapes).toHaveLength(3);
    for (const shape of shapes)
      expect(shape).toHaveAttribute("aria-hidden", "true");
    expect(container.textContent).toBe("");
    await user.tab();
    expect(document.body).toHaveFocus();
  });
});
