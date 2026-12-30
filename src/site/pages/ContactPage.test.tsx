import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FunctionResult } from "~/core/data/callFunction";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";

const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
let answer: FunctionResult<unknown> = { ok: true, data: {} };
let hold: Promise<void> | null = null;
let release: () => void = () => undefined;

vi.mock("~/core/data/callFunction", () => ({
  callFunction: async (name: string, body: Record<string, unknown>) => {
    calls.push({ name, body });
    if (hold) await hold;
    return answer;
  },
}));

beforeEach(() => {
  calls.length = 0;
  answer = { ok: true, data: {} };
  hold = null;
  stubReducedMotion(true);
  stubIntersection();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const layouts = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => node.dataset.layout as SectionLayout);

const banned = ["goedgekeurd", "afgekeurd", "gecertificeerd", "gegarandeerd", "risicovrij", "veilig", "illegaal", "schijnzelfstandig"];
function wordsAreFine(container: HTMLElement) {
  const words = (container.textContent ?? "").toLowerCase();
  for (const word of banned) expect(words).not.toContain(word);
  expect(words).not.toMatch(/[–—]/);
}

async function renderPage(name: "ContactPage" | "PilotPage") {
  const { default: Page } = name === "ContactPage" ? await import("./ContactPage") : await import("./PilotPage");
  return renderUi(<Page />);
}

describe("Contact", () => {
  async function fill(user: ReturnType<typeof renderUi>["user"]) {
    await user.type(screen.getByLabelText("Naam"), "Sanne Bakker");
    await user.type(screen.getByLabelText("E-mailadres"), "sanne@example.nl");
    await user.type(screen.getByLabelText("Je vraag"), "Werkt Kordis ook voor een eigen ploeg?");
  }

  it("is built in E: the opening with the form beside the starters, then the answers people look for", async () => {
    const { container } = await renderPage("ContactPage");
    expect(layouts(container)).toEqual(["intro", "head"]);
    const body = container.querySelector("[data-contact-body]")!;
    expect(body.querySelector("[data-contact-start]")).not.toBeNull();
    expect(body.querySelector("form")).not.toBeNull();
  });

  it("puts a starter in the question, with the cursor at its end, and picks it again after a change", async () => {
    const { user } = await renderPage("ContactPage");
    const field = screen.getByLabelText("Je vraag") as HTMLTextAreaElement;
    const starter = screen.getByRole("button", { name: "Inhuur via een crew-leverancier" });
    await user.click(starter);
    await vi.waitFor(() => expect(field).toHaveFocus());
    expect(field).toHaveValue("We huren mensen in via een crew-leverancier. Hoe werkt dat in Kordis?");
    expect(field.selectionStart).toBe(field.value.length);
    expect(starter).toHaveAttribute("aria-pressed", "true");
    await user.type(field, " En wie tekent?");
    await user.click(starter);
    await vi.waitFor(() => expect(field).toHaveValue("We huren mensen in via een crew-leverancier. Hoe werkt dat in Kordis?"));
  });

  it("says what happens when you send, and links the questions people ask most", async () => {
    const { container } = await renderPage("ContactPage");
    const next = container.querySelectorAll("[data-contact-next] li");
    expect(next).toHaveLength(3);
    expect(next[2]).toHaveTextContent("Binnen vijf werkdagen krijg je antwoord");
    const asked = [...container.querySelectorAll<HTMLAnchorElement>("[data-contact-faq] li a")];
    expect(asked.map((link) => link.textContent)).toEqual([
      "Geeft Kordis mij zekerheid?",
      "Wat betekenen Zelfstandig, Aandachtspunten en Twijfel?",
      "Wat is een uitvraag?",
      "Kan ik Kordis nu gebruiken?",
    ]);
    expect(asked.map((link) => link.getAttribute("href"))).toEqual([
      "/veelgestelde-vragen#vraag-about-1",
      "/veelgestelde-vragen#vraag-dossier-1",
      "/veelgestelde-vragen#vraag-planning-1",
      "/veelgestelde-vragen#vraag-join-1",
    ]);
    expect(screen.getByRole("link", { name: "Alle veelgestelde vragen" })).toHaveAttribute("href", "/veelgestelde-vragen");
  });

  it("is a plain contact form, without the questions of the pilot", async () => {
    const { container } = await renderPage("ContactPage");
    expect(screen.getByRole("heading", { level: 1, name: "Contact" })).toBeInTheDocument();
    expect(container.querySelector("section[data-layout=intro]")).toHaveTextContent("binnen vijf werkdagen");
    expect(screen.getByRole("form", { name: "Een vraag stellen" })).toBeInTheDocument();
    expect(screen.queryByText("Ik ben")).toBeNull();
    expect(screen.queryByText(/zzp'ers huur je/)).toBeNull();
    expect(screen.getByRole("link", { name: "Lees de privacyverklaring." })).toHaveAttribute("href", "/privacy");
    expect(sectionOrderErrors(layouts(container))).toEqual([]);
    wordsAreFine(container);
  });

  it("says where else to go: the pilot and the functions", async () => {
    const { container } = await renderPage("ContactPage");
    const ways = container.querySelectorAll("[data-contact-ways] li");
    expect(ways).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Meld je aan voor de pilot" })).toHaveAttribute("href", "/pilot");
    expect(screen.getByRole("link", { name: "Bekijk de functies" })).toHaveAttribute("href", "/functies");
  });

  it("drops the line about the pilot after the pilot", async () => {
    vi.resetModules();
    vi.doMock("~/site/config", async (original) => ({ ...(await original<object>()), siteMode: "open" }));
    const { container } = await renderPage("ContactPage");
    expect(container.querySelectorAll("[data-contact-ways] li")).toHaveLength(1);
    expect(screen.queryByRole("link", { name: "Meld je aan voor de pilot" })).toBeNull();
    vi.doUnmock("~/site/config");
    vi.resetModules();
  });

  it("asks for the question, and sends nothing without it", async () => {
    const { user } = await renderPage("ContactPage");
    await user.click(screen.getByRole("button", { name: "Verstuur" }));
    expect(await screen.findByText("Schrijf je vraag.")).toBeInTheDocument();
    expect(screen.getByText("Vul je naam in.")).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it("sends the question with its topic and shows the confirmation", async () => {
    const { user, container } = await renderPage("ContactPage");
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Verstuur" }));
    expect(await screen.findByText("Je bericht is binnen")).toBeInTheDocument();
    expect(container.querySelector("[data-form]")).toBeNull();
    expect(calls).toEqual([
      {
        name: "submit-contact",
        body: expect.objectContaining({ topic: "question", name: "Sanne Bakker", message: "Werkt Kordis ook voor een eigen ploeg?", website: "" }),
      },
    ]);
  });

  it("keeps what was filled in when sending fails", async () => {
    answer = { ok: false, error: { code: "unavailable" } };
    const { user } = await renderPage("ContactPage");
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Verstuur" }));
    expect(await screen.findByText(/Het versturen is niet gelukt/)).toBeInTheDocument();
    expect(screen.getByLabelText("Je vraag")).toHaveValue("Werkt Kordis ook voor een eigen ploeg?");
    expect(screen.getByLabelText("E-mailadres")).toHaveValue("sanne@example.nl");
  });
});

describe("Aanmelden voor de pilot", () => {
  async function fill(user: ReturnType<typeof renderUi>["user"], kind = "een bedrijf dat inhuurt") {
    await user.type(screen.getByLabelText("Naam"), "Lotte de Vries");
    await user.type(screen.getByLabelText("E-mailadres"), "lotte@example.nl");
    await user.click(screen.getByRole("radio", { name: kind }));
    await user.type(screen.getByLabelText(/Bericht/), "We huren elk seizoen veertig mensen in.");
  }

  it("has the opening with the term, the card of the pilot, the form, what you can expect, and the way to Contact", async () => {
    const { container } = await renderPage("PilotPage");
    expect(screen.getByRole("heading", { level: 1, name: "Doe mee aan de pilot" })).toBeInTheDocument();
    expect(container.querySelector("section[data-layout=intro]")).toHaveTextContent("binnen vijf werkdagen");
    const offer = container.querySelector("[data-pilot-offer]")!;
    expect(offer).toHaveTextContent("Gratis");
    expect(offer).toHaveTextContent("tot oktober 2027");
    expect(offer.querySelectorAll("li").length).toBeGreaterThan(5);
    expect(container.querySelectorAll("[data-pilot-expect] li")).toHaveLength(3);
    expect(screen.getByRole("form", { name: "Aanmelden voor de pilot" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Stuur ons een bericht." })).toHaveAttribute("href", "/contact");
    // On a phone the form comes right after the card, before the steps.
    const order = [...container.querySelector("[data-pilot-body]")!.children].map((node) =>
      node.hasAttribute("data-pilot-offer") ? "offer" : node.querySelector("form") ? "form" : "steps",
    );
    expect(order).toEqual(["offer", "form", "steps"]);
    expect(layouts(container)).toEqual(["intro", "head"]);
    expect(sectionOrderErrors(layouts(container))).toEqual([]);
    wordsAreFine(container);
  });

  it("links the questions about the pilot to the question itself", async () => {
    await renderPage("PilotPage");
    expect(screen.getByRole("link", { name: "Wat houdt de pilot in?" })).toHaveAttribute("href", "/veelgestelde-vragen#vraag-join-2");
    expect(screen.getByRole("link", { name: "Alle veelgestelde vragen" })).toHaveAttribute("href", "/veelgestelde-vragen");
  });

  it("says under each field what has to happen, and sends nothing", async () => {
    const { user } = await renderPage("PilotPage");
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByText("Vul je naam in.")).toBeInTheDocument();
    expect(screen.getByText("Vul een e-mailadres in waarop we je kunnen bereiken.")).toBeInTheDocument();
    expect(screen.getByText("Kies wat bij je past.")).toBeInTheDocument();
    expect(screen.getByLabelText("Naam")).toHaveAttribute("aria-invalid", "true");
    expect(calls).toHaveLength(0);
  });

  it("asks the number of zzp'ers only of a company or of both", async () => {
    const { user } = await renderPage("PilotPage");
    const volume = () => screen.queryByText("Hoeveel zzp'ers huur je ongeveer in per jaar?");
    expect(volume()).toBeNull();
    await user.click(screen.getByRole("radio", { name: "een zzp'er" }));
    expect(volume()).toBeNull();
    await user.click(screen.getByRole("radio", { name: "allebei" }));
    expect(volume()).toBeInTheDocument();
  });

  it("sends the sign-up and puts the confirmation in its place", async () => {
    const { user, container } = await renderPage("PilotPage");
    await fill(user);
    await user.click(screen.getByRole("radio", { name: "6 tot 20" }));
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByText("Je aanmelding is binnen")).toBeInTheDocument();
    expect(container.querySelector("[data-form]")).toBeNull();
    expect(container.querySelector("[data-form-sent]")).toHaveTextContent("We reageren binnen vijf werkdagen.");
    expect(calls[0]).toEqual({
      name: "submit-contact",
      body: expect.objectContaining({ topic: "pilot", email: "lotte@example.nl", kind: "company", volume: "6-20", website: "" }),
    });
  });

  it("disables the button while sending, and says it is busy", async () => {
    hold = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { user } = await renderPage("PilotPage");
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByRole("button", { name: /Bezig met aanmelden/ })).toBeDisabled();
    release();
    expect(await screen.findByText("Je aanmelding is binnen")).toBeInTheDocument();
  });

  it("keeps everything that was filled in when sending fails, with the notice above the button", async () => {
    answer = { ok: false, error: { code: "unavailable" } };
    const { user, container } = await renderPage("PilotPage");
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByText(/Het aanmelden is niet gelukt/)).toBeInTheDocument();
    const failure = container.querySelector("[data-form-failure=failed]")!;
    const button = screen.getByRole("button", { name: "Meld me aan" });
    expect(failure.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByLabelText("Naam")).toHaveValue("Lotte de Vries");
    expect(screen.getByLabelText("E-mailadres")).toHaveValue("lotte@example.nl");
    expect(screen.getByLabelText(/Bericht/)).toHaveValue("We huren elk seizoen veertig mensen in.");
    expect(screen.getByRole("radio", { name: "een bedrijf dat inhuurt" })).toBeChecked();
  });

  it("says how long to wait after too many attempts, and sends no number for a zzp'er", async () => {
    answer = { ok: false, error: { code: "rate_limited", minutes: 45 } };
    const { user } = await renderPage("PilotPage");
    await fill(user, "een zzp'er");
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByText("Je hebt het al vaak geprobeerd. Probeer het over 45 minuten nog een keer.")).toBeInTheDocument();
    expect(calls[0]!.body.volume).toBeUndefined();
  });

  it("puts a field the function refuses under that field", async () => {
    answer = { ok: false, error: { code: "invalid_input", field: "email" } };
    const { user } = await renderPage("PilotPage");
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Meld me aan" }));
    expect(await screen.findByText("Vul een e-mailadres in waarop we je kunnen bereiken.")).toBeInTheDocument();
  });

  it("has a hidden field a person never reaches", async () => {
    const { container } = await renderPage("PilotPage");
    const hidden = container.querySelector<HTMLInputElement>("input[name=website]")!;
    expect(hidden.tabIndex).toBe(-1);
    expect(hidden.closest("[aria-hidden=true]")).not.toBeNull();
  });
});
