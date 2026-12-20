import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { learnArticles } from "~/site/content";
import { learnGroups, relatedArticles } from "~/site/learn";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import LearnArticlePage, { meta } from "./LearnArticlePage";
import LearnPage from "./LearnPage";

beforeEach(() => {
  stubReducedMotion(true);
  stubIntersection();
});

afterEach(() => vi.unstubAllGlobals());

function renderArticle(slug: string) {
  return render(
    <MemoryRouter initialEntries={[`/leren/${slug}`]}>
      <Routes>
        <Route path="/leren/:slug" element={<LearnArticlePage />} />
      </Routes>
    </MemoryRouter>,
  ).container;
}

const slugs = ["zelfstandig-of-in-dienst", "wat-een-dossier-is", "rechtsvermoeden", "twijfel", "werken-in-duitsland"];

/** The words of the page, without the examples from the app and their data. */
function ownText(container: HTMLElement) {
  const main = container.querySelector("main")!.cloneNode(true) as HTMLElement;
  for (const node of main.querySelectorAll("[data-aside-example], [data-article-sources], [data-article-facts]")) node.remove();
  return main.textContent ?? "";
}

describe("the five articles (A16 9)", () => {
  it("are the five that were decided, each with a source and a day it was checked", () => {
    expect(learnArticles.map((article) => article.slug).sort()).toEqual([...slugs].sort());
    for (const article of learnArticles) {
      expect(article.meta.sources.length).toBeGreaterThan(0);
      expect(article.meta.lastCheckedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.parts[0]!.kind).toBe("text");
    }
  });

  it("point to related articles that exist, at most three", () => {
    for (const article of learnArticles) expect(relatedArticles(article).length).toBeLessThanOrEqual(3);
  });

  it("say what the dossier says about the outcomes and Twijfel (DOSSIER 4.2)", () => {
    const twijfel = renderArticle("twijfel");
    expect(twijfel.querySelector("[data-summary] p")!.textContent).toMatch(/^Twijfel betekent dat drie of meer gezichtspunten/);
    const dossier = renderArticle("wat-een-dossier-is");
    expect(dossier.textContent).toContain("Een of twee gezichtspunten wijzen op werken in dienst.");
    expect(dossier.textContent).toContain("Drie of meer gezichtspunten wijzen op werken in dienst.");
  });

  it("give the amount of the presumption only with the law and the Rijksoverheid as source, and no past tense before the date", () => {
    const page = renderArticle("rechtsvermoeden");
    const text = page.textContent ?? "";
    expect(text).toContain("ten hoogste € 36 per uur");
    expect(text).toContain("Volgens de Rijksoverheid");
    expect(text).not.toMatch(/Sinds 31 december 2026/);
    const sources = [...page.querySelectorAll("[data-article-source] a")].map((link) => link.getAttribute("href"));
    expect(sources).toContain("https://zoek.officielebekendmakingen.nl/stb-2026-158.html");
  });

  it("use none of the words Kordis does not use, and no dash", () => {
    for (const slug of slugs) {
      const text = ownText(renderArticle(slug));
      expect(text).not.toMatch(/goedgekeurd|afgekeurd|gecertificeerd|gegarandeerd|risicovrij|veilig|illegaal|schijnzelfstandig|conform de Belastingdienst/i);
      expect(text).not.toMatch(/ [–—] /);
    }
  });
});

describe("an article (A17)", () => {
  it("has the head with the group as breadcrumb, the answer first, the two blocks, the sources and the line about advice", () => {
    const page = renderArticle("zelfstandig-of-in-dienst");
    const crumbs = within(page).getByRole("navigation", { name: "Kruimelpad" });
    expect(within(crumbs).getByRole("link", { name: "De regels" })).toHaveAttribute("href", "/leren?onderwerp=regels");
    expect(page.querySelector("[data-article-facts]")!.textContent).toContain("Nagekeken op 20-12-2026");
    expect(within(page).getByRole("heading", { level: 2, name: "In het kort" })).toBeInTheDocument();
    expect(page.querySelector("[data-summary] p")!.textContent).toMatch(/^Of iemand als zelfstandige of in dienst werkt/);
    expect(page.querySelector('[data-aside="open"]')).not.toBeNull();
    const kordis = page.querySelector('[data-aside="kordis"]')!;
    expect(kordis.querySelector("[data-aside-example] [data-example]")).not.toBeNull();
    expect(page.querySelectorAll("[data-article-source]").length).toBe(2);
    expect(page.querySelectorAll("[data-learn-related] [data-article-card]").length).toBe(3);
    expect(page.querySelector("[data-learn-disclaimer]")!.textContent).toBe("Dit is uitleg en geen advies. Voor je eigen situatie ga je naar een adviseur.");
  });

  it("shows no line about its age while it was checked less than half a year ago", () => {
    expect(renderArticle("twijfel").querySelector("[data-stale]")).toBeNull();
  });

  it("has its own title and description, and the article as structured data", () => {
    const tags = meta({ params: { slug: "rechtsvermoeden" } });
    expect(tags).toContainEqual({ title: "Het rechtsvermoeden" });
    expect(tags.find((tag) => "name" in tag && tag.name === "description")).toBeDefined();
    const data = (tags.find((tag) => "script:ld+json" in tag) as { "script:ld+json": { "@type": string; headline: string } })["script:ld+json"];
    expect(data).toMatchObject({ "@type": "Article", headline: "Het rechtsvermoeden" });
  });

  it("shows a link to the overview when the address does not exist", () => {
    const page = renderArticle("bestaat-niet");
    expect(within(page).getByRole("heading", { level: 1 })).toHaveTextContent("Dit artikel bestaat niet");
    expect(within(page).getByRole("link", { name: "Naar het overzicht van Leren" })).toHaveAttribute("href", "/leren");
  });
});

describe("the overview (A16)", () => {
  it("has a sidebar with the topics that have articles, in the order of A16, and the featured article large", () => {
    const { container } = renderUi(<LearnPage />);
    const sidebar = container.querySelector("[data-learn-sidebar]")!;
    const topics = [...sidebar.querySelectorAll("[data-learn-topic]")].map((topic) => topic.getAttribute("data-learn-topic"));
    expect(topics).toEqual(["all", "rules", "dossier", "foreign"]);
    expect(topics.slice(1)).toEqual(learnGroups().map((group) => group.key));
    expect(sidebar.querySelector('[data-learn-topic="all"]')!.textContent).toContain("5");
    expect(container.querySelectorAll("[data-article-card]").length).toBe(5);
    expect(container.querySelectorAll("[data-article-cover]").length).toBe(5);
    const featured = container.querySelector("[data-learn-featured] [data-article-card]")!;
    expect(featured).toHaveAttribute("href", "/leren/zelfstandig-of-in-dienst");
    expect(featured.textContent).toContain("Uitgelicht");
    expect(featured.textContent).toContain("Nagekeken op 20-12-2026");
    expect(container.querySelector("[data-learn-count]")!.textContent).toBe("5 artikelen");
  });

  it("filters by topic, and opens a topic from ?onderwerp=", async () => {
    const { user, container } = renderUi(<LearnPage />);
    await user.click(screen.getByRole("button", { name: /^Het dossier/ }));
    expect(screen.getByRole("button", { name: /^Het dossier/ })).toHaveAttribute("aria-pressed", "true");
    const groups = [...container.querySelectorAll("[data-learn-group]")].map((item) => item.getAttribute("data-learn-group"));
    expect(groups).toEqual(["dossier", "dossier"]);
    expect(container.querySelector("[data-learn-featured]")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Wis de filters" }));
    expect(container.querySelectorAll("[data-article-card]").length).toBe(5);

    const opened = render(
      <MemoryRouter initialEntries={["/leren?onderwerp=buitenland"]}>
        <LearnPage />
      </MemoryRouter>,
    ).container;
    expect([...opened.querySelectorAll("[data-article-card]")].map((card) => card.getAttribute("href"))).toEqual(["/leren/werken-in-duitsland"]);
  });

  it("sorts by title and by reading time", async () => {
    const { user, container } = renderUi(<LearnPage />);
    const hrefs = () => [...container.querySelectorAll("[data-learn-list] [data-article-card]")].map((card) => card.getAttribute("href")!.slice(7));
    await user.selectOptions(screen.getByRole("combobox", { name: "Sorteren" }), "Op titel");
    expect(container.querySelector("[data-learn-featured]")).toBeNull();
    expect(hrefs()).toHaveLength(5);
    const titles = [...container.querySelectorAll("[data-learn-list] [data-article-card] h3")].map((title) => title.textContent!);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, "nl")));
    await user.selectOptions(screen.getByRole("combobox", { name: "Sorteren" }), "Kortste eerst");
    expect(hrefs().at(-1)).toBe("zelfstandig-of-in-dienst");
  });

  it("filters while typing, and says so when nothing is found", async () => {
    const user = userEvent.setup();
    const { container } = renderUi(<LearnPage />);
    const field = screen.getByRole("textbox", { name: "Zoek in Leren" });
    await user.type(field, "duitsland");
    expect(container.querySelectorAll("[data-article-card]").length).toBe(1);
    await user.clear(field);
    await user.type(field, "Twijfel");
    expect(container.querySelectorAll("[data-article-card]").length).toBe(1);
    await user.clear(field);
    await user.type(field, "zeilboot");
    expect(container.querySelectorAll("[data-article-card]").length).toBe(0);
    expect(container.querySelector("[data-learn-empty]")!.textContent).toContain("Er is niets gevonden voor zeilboot.");
  });

  it("ends with the line that Leren is explanation and no advice, with Contact", () => {
    const { container } = renderUi(<LearnPage />);
    const line = container.querySelector("[data-learn-disclaimer]")!;
    expect(line.textContent).toContain("Leren is uitleg en geen advies.");
    expect(within(line as HTMLElement).getByRole("link")).toHaveAttribute("href", "/contact");
  });
});
