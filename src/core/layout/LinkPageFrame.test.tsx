// The frame of a link page in E (O.31): header on paper, a card without a shadow, the bar of the app at the
// bottom, the line of the site in the footer, and the address not passed on.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { LinkPageFrame } from "./LinkPageFrame";

describe("LinkPageFrame (O.31)", () => {
  it("asks the browser not to pass on the address, and has the line of the site in the footer", () => {
    const { container } = renderUi(
      <LinkPageFrame page="D4" signedInAs="Ilse Verhoef">
        <p>inhoud</p>
      </LinkPageFrame>,
    );
    expect(document.querySelector('meta[name="referrer"]')).toHaveAttribute("content", "no-referrer");
    expect(container.querySelector("footer")).toHaveTextContent("Planning en afspraken voor de evenementensector.");
    expect(screen.getByRole("link", { name: "Wat is Kordis voor zzp'ers?" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Privacyverklaring" })).toBeTruthy();
    expect(container.querySelector("header")).toHaveClass("bg-surface-ground");
    expect(container.querySelector("header")).toHaveTextContent("Ilse Verhoef");
  });

  it("puts the content in a white card with a thin line and no shadow", () => {
    const { container } = renderUi(
      <LinkPageFrame page="D1">
        <p>inhoud</p>
      </LinkPageFrame>,
    );
    const card = container.querySelector("[data-link-card]")!;
    expect(card).toHaveClass("bg-surface", "border", "rounded-[16px]");
    expect(card.className).not.toMatch(/shadow/);
  });

  it("bare keeps the narrow width without the card, so content with its own cards is never a card in a card", () => {
    const { container } = renderUi(
      <LinkPageFrame page="D3" bare>
        <p>inhoud</p>
      </LinkPageFrame>,
    );
    expect(container.querySelector("[data-link-card]")).toBeNull();
    expect(container.querySelector("main")!.className).toContain("max-w-[640px]");
  });

  it("puts the action in the StickyActionBar, which stays under the content on a wide screen", () => {
    renderUi(
      <LinkPageFrame page="D4" action={<button>Antwoord versturen</button>} actionSummary={{ strong: "1 van 3 shifts beantwoord" }}>
        <p>inhoud</p>
      </LinkPageFrame>,
    );
    const bar = document.querySelector("[data-sticky-action]")!;
    expect(bar).toHaveAttribute("data-sticky-wide", "static");
    expect(bar.className).not.toMatch(/sm:hidden/);
    expect(bar).toHaveTextContent("1 van 3 shifts beantwoord");
    expect(bar.querySelector("[data-link-action]")).toContainElement(screen.getByRole("button", { name: "Antwoord versturen" }));
  });
});

describe("the link pages are not for search engines", () => {
  it.each([
    ["D1", () => import("~/modules/links/pages/InvitePage")],
    ["D2", () => import("~/modules/jobs/pages/JobLinkPage")],
    ["D3", () => import("~/modules/signing/pages/SignLinkPage")],
    ["D4", () => import("~/modules/inquiries/pages/InquiryLinkPage")],
    ["D5", () => import("~/modules/network/pages/IntroPage")],
  ])("%s says noindex", async (_page, load) => {
    const page = (await load()) as { meta: () => Array<{ name?: string; content?: string }> };
    expect(page.meta()).toContainEqual({ name: "robots", content: "noindex" });
  });
});
