import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FunctionResult } from "~/core/data/callFunction";
import { href, routePath } from "~/core/routing/paths";
import { newsletterPaths } from "~/site/newsletter";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";

const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
let answer: FunctionResult<unknown> = { ok: true, data: {} };

vi.mock("~/core/data/callFunction", () => ({
  callFunction: async (name: string, body: Record<string, unknown>) => {
    calls.push({ name, body });
    return answer;
  },
}));

beforeEach(() => {
  calls.length = 0;
  answer = { ok: true, data: {} };
  stubReducedMotion(true);
  stubIntersection();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const TOKEN = "A".repeat(43);

async function renderLink(kind: "confirm" | "unsubscribe") {
  const { default: Page } = kind === "confirm" ? await import("./NewsletterConfirmPage") : await import("./NewsletterUnsubscribePage");
  const key = kind === "confirm" ? "linkNewsletterConfirm" : "linkNewsletterUnsubscribe";
  const user = userEvent.setup();
  const view = render(
    <MemoryRouter initialEntries={[href(key, { token: TOKEN })]}>
      <Routes>
        <Route path={routePath(key)} element={<Page />} />
      </Routes>
    </MemoryRouter>,
  );
  return { user, ...view };
}

describe("the paths in a mail", () => {
  it("are the paths of the two link pages in the register", () => {
    expect(href("linkNewsletterConfirm", { token: TOKEN })).toBe(`${newsletterPaths.confirm}${TOKEN}`);
    expect(href("linkNewsletterUnsubscribe", { token: TOKEN })).toBe(`${newsletterPaths.unsubscribe}${TOKEN}`);
  });
});

describe("the form", () => {
  async function blogForm() {
    const { default: BlogPage } = await import("./BlogPage");
    return renderUi(<BlogPage />);
  }

  it("stands on Backstage with the anchor, and asks only for an e-mail address", async () => {
    const { container } = await blogForm();
    const block = container.querySelector("#nieuwsbrief");
    expect(block).not.toBeNull();
    expect(block).toHaveTextContent("Blijf op de hoogte");
    expect(block).toHaveTextContent("hooguit een keer per maand");
    const form = screen.getByRole("form", { name: "Blijf op de hoogte" });
    expect(form.querySelectorAll("input:not([tabindex='-1'])")).toHaveLength(1);
    expect(form).toHaveAttribute("data-newsletter-form", "blog");
  });

  it("sends the address and the place, then says a mail with a link is coming", async () => {
    const { user, container } = await blogForm();
    await user.type(screen.getByLabelText("E-mailadres"), "lotte@example.nl");
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    await waitFor(() => expect(container.querySelector("[data-newsletter-sent]")).toHaveTextContent("Bijna klaar"));
    expect(calls).toEqual([{ name: "subscribe-newsletter", body: { email: "lotte@example.nl", source: "blog", website: "" } }]);
  });

  it("does not send a wrong address", async () => {
    const { user } = await blogForm();
    await user.type(screen.getByLabelText("E-mailadres"), "geen-adres");
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByText("Vul een geldig e-mailadres in.")).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it("keeps the address when it fails, and says how long to wait after too many attempts", async () => {
    const { user } = await blogForm();
    answer = { ok: false, error: { code: "rate_limited", minutes: 12 } };
    await user.type(screen.getByLabelText("E-mailadres"), "lotte@example.nl");
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByText(/over 12 minuten/)).toBeInTheDocument();
    expect(screen.getByLabelText("E-mailadres")).toHaveValue("lotte@example.nl");
    answer = { ok: false, error: { code: "unavailable" } };
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByText("Het aanmelden is niet gelukt. Probeer het nog een keer.")).toBeInTheDocument();
  });
});

describe("Bevestig je aanmelding", () => {
  it("does nothing on opening: only the button confirms", async () => {
    const { user } = await renderLink("confirm");
    expect(screen.getByRole("heading", { level: 1, name: "Bevestig je aanmelding" })).toBeInTheDocument();
    expect(calls).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Bevestig je aanmelding" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Je aanmelding is bevestigd."));
    expect(calls).toEqual([{ name: "confirm-newsletter", body: { token: TOKEN } }]);
    expect(screen.queryByRole("button", { name: "Bevestig je aanmelding" })).toBeNull();
  });

  it("shows the back door, with the letter going in until it is confirmed (O.31)", async () => {
    const { user, container } = await renderLink("confirm");
    expect(screen.getByRole("img", { name: "Een brief gaat door de brievenbus van een achterdeur" })).toBeInTheDocument();
    expect(document.title).toBe("Bevestig je aanmelding | Kordis");
    expect(container.querySelector('[data-stage-door="confirm"] .stage-door-letter')).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Bevestig je aanmelding" }));
    await waitFor(() => expect(container.querySelector('[data-stage-door="confirmed"]')).not.toBeNull());
    expect(container.querySelector(".stage-door-letter")).toBeNull();
    expect(container.querySelector('[data-newsletter-page] [class*="shadow"]')).toBeNull();
  });

  it.each([
    ["token_expired", "Deze link is verlopen."],
    ["token_invalid", "Deze link werkt niet."],
    ["token_revoked", "Deze link werkt niet."],
    ["token_used", "Deze link werkt niet."],
  ] as const)("says what to do when the link gives %s", async (code, words) => {
    answer = { ok: false, error: { code } };
    const { user } = await renderLink("confirm");
    await user.click(screen.getByRole("button", { name: "Bevestig je aanmelding" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(words);
    expect(screen.getByRole("link", { name: "Naar Backstage" })).toHaveAttribute("href", "/blog");
  });

  it("keeps the button when the service does not answer", async () => {
    answer = { ok: false, error: { code: "unavailable" } };
    const { user } = await renderLink("confirm");
    await user.click(screen.getByRole("button", { name: "Bevestig je aanmelding" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Het bevestigen is niet gelukt.");
    expect(screen.getByRole("button", { name: "Bevestig je aanmelding" })).toBeInTheDocument();
  });
});

describe("Afmelden", () => {
  it("unsubscribes with one click: as soon as the page opens", async () => {
    await renderLink("unsubscribe");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Je bent afgemeld."));
    expect(calls).toEqual([{ name: "unsubscribe-newsletter", body: { token: TOKEN } }]);
  });

  it("turns the lamp above the door off once unsubscribed (O.31)", async () => {
    const { container } = await renderLink("unsubscribe");
    await waitFor(() => expect(container.querySelector('[data-stage-door="unsubscribed"]')).not.toBeNull());
    expect(screen.getByRole("img", { name: "De lamp boven de achterdeur is uit, de brief ligt ernaast" })).toBeInTheDocument();
  });

  it("says when the link does not work", async () => {
    answer = { ok: false, error: { code: "token_invalid" } };
    await renderLink("unsubscribe");
    expect(await screen.findByRole("alert")).toHaveTextContent("Deze link werkt niet.");
  });
});

describe("Houd me op de hoogte", () => {
  it.each([["FeaturesPage", () => import("./FeaturesPage")]] as const)("on %s points to the form on Backstage", async (_name, load) => {
    const { default: Page } = await load();
    renderUi(<Page />);
    expect(screen.getByRole("link", { name: "Houd me op de hoogte" })).toHaveAttribute("href", "/blog#nieuwsbrief");
  });
});
