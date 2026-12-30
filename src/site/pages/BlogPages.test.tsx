import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { entries, entryCategories, type Guide, type Post, relatedEntries, sortedEntries, staleAtBuild } from "~/site/blog";
import { sheetNavigation } from "~/site/frame/navigation";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import BlogPage from "./BlogPage";
import { findEntry } from "~/site/blog";
import BlogPostPage, { meta, postStructuredData } from "./BlogPostPage";

/** The structured data in the head, wherever it stands among the tags. */
const ldOf = (slug: string) => postStructuredData(findEntry(slug)!) as Record<string, unknown>;

beforeEach(() => {
  stubReducedMotion(true);
  stubIntersection();
});

afterEach(() => vi.unstubAllGlobals());

function renderEntry(slug: string) {
  return render(
    <MemoryRouter initialEntries={[`/blog/${slug}`]}>
      <Routes>
        <Route path="/blog/:slug" element={<BlogPostPage />} />
      </Routes>
    </MemoryRouter>,
  ).container;
}

const guideSlugs = ["zelfstandig-of-in-dienst", "wat-een-dossier-is", "rechtsvermoeden", "twijfel", "werken-in-duitsland"];
const postSlugs = ["waarom-kordis-er-is", "een-dossier-bij-een-opbouw", "klus-in-duitsland", "rechtsvermoeden-en-dagprijs"];
const banned = /goedgekeurd|afgekeurd|gecertificeerd|gegarandeerd|risicovrij|veilig|illegaal|schijnzelfstandig|conform de Belastingdienst|keurt/i;

/** The words of the page, without the examples from the app, the sources and the facts. */
function ownText(container: HTMLElement) {
  const main = container.querySelector("main")!.cloneNode(true) as HTMLElement;
  for (const node of main.querySelectorAll("[data-aside-example], [data-article-sources], [data-article-facts]")) node.remove();
  return main.textContent ?? "";
}

function fakePost(slug: string, category: Post["meta"]["category"], extra: Partial<Post["meta"]> = {}): Post {
  return {
    kind: "post",
    slug,
    readingMinutes: 2,
    parts: [{ kind: "text", html: "<p>Tekst.</p>" }],
    toc: [],
    meta: {
      title: slug,
      description: "D",
      date: "2026-12-20",
      author: "Pascal Meers",
      category,
      aboutRules: false,
      sources: [],
      draft: false,
      ...extra,
    },
  };
}

function fakeGuide(slug: string, extra: Partial<Guide["meta"]> = {}): Guide {
  return {
    kind: "learn",
    slug,
    readingMinutes: 2,
    parts: [{ kind: "text", html: "<p>Tekst.</p>" }],
    toc: [],
    meta: {
      title: slug,
      description: "D",
      version: "1.0",
      lastCheckedAt: "2026-12-20",
      author: "Kordis",
      sources: [],
      related: [],
      draft: false,
      ...extra,
    },
  };
}

describe("the nine articles of Backstage (ARCHITECTUUR 3.28)", () => {
  it("carry the name of Kordis, also when the head names no writer", () => {
    for (const entry of entries) expect(entry.meta.author).toBe("Kordis");
    expect(renderEntry("twijfel").querySelector("[data-article-facts]")!.textContent).toContain("Door Kordis");
    const ld = ldOf("twijfel") as { author: unknown };
    expect(ld.author).toEqual({ "@type": "Organization", name: "Kordis" });
  });

  it("are the five explanations and the four posts; the post about the controls waits for its source", () => {
    expect(
      entries
        .filter((entry) => entry.kind === "learn")
        .map((entry) => entry.slug)
        .sort(),
    ).toEqual([...guideSlugs].sort());
    expect(
      entries
        .filter((entry) => entry.kind === "post")
        .map((entry) => entry.slug)
        .sort(),
    ).toEqual([...postSlugs].sort());
  });

  it("an explanation has a source and a day it was checked; a post about rules a source and an explanation", () => {
    for (const entry of entries) {
      if (entry.kind === "learn") {
        expect(entry.meta.sources.length).toBeGreaterThan(0);
        expect(entry.meta.lastCheckedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(entry.meta.related.length).toBeLessThanOrEqual(3);
      } else if (entry.meta.aboutRules) {
        expect(entry.meta.sources.length).toBeGreaterThan(0);
        expect(entry.meta.learn).toBeTruthy();
      }
    }
  });

  it("stop the build on two of the same address, or on a link to an explanation that does not exist", () => {
    expect(() => sortedEntries([fakeGuide("a")], [fakePost("a", "tips")])).toThrow(/het adres a staat twee keer/);
    expect(() => sortedEntries([], [fakePost("b", "tips", { learn: "bestaat-niet" })])).toThrow(/learn bestaat-niet bestaat niet/);
    expect(() => sortedEntries([fakeGuide("c", { related: ["weg"] })], [])).toThrow(/related weg bestaat niet/);
  });

  it("use none of the words Kordis does not use, and no dash", () => {
    for (const slug of [...guideSlugs, ...postSlugs]) {
      const text = ownText(renderEntry(slug));
      expect(text).not.toMatch(banned);
      expect(text).not.toMatch(/ [–—] /);
    }
  });

  it("say what the dossier says about the outcomes and Twijfel (DOSSIER 4.2)", () => {
    const twijfel = renderEntry("twijfel");
    expect(twijfel.querySelector("[data-summary] p")!.textContent).toMatch(/^Twijfel betekent dat drie of meer gezichtspunten/);
    const dossier = renderEntry("wat-een-dossier-is").textContent ?? "";
    expect(dossier).toContain("Een of twee gezichtspunten wijzen op werken in dienst.");
    expect(dossier).toContain("Drie of meer gezichtspunten wijzen op werken in dienst.");
  });

  it("give the amount of the presumption only with the law as source, and no past tense before the date", () => {
    for (const slug of ["rechtsvermoeden", "rechtsvermoeden-en-dagprijs"]) {
      const page = renderEntry(slug);
      const text = page.textContent ?? "";
      expect(text).toContain("ten hoogste € 36 per uur");
      expect(text).not.toMatch(/Sinds 31 december 2026/);
      const sources = [...page.querySelectorAll("[data-article-source] a")].map((link) => link.getAttribute("href"));
      expect(sources).toContain("https://zoek.officielebekendmakingen.nl/stb-2026-158.html");
    }
  });
});

describe("the overview (A22)", () => {
  it("shows only the categories that have articles, Uitleg first (the check of BOUWPLAN V.14)", () => {
    const { container } = renderUi(<BlogPage />);
    const shown = [...container.querySelectorAll("[data-blog-category]")].map((item) => item.getAttribute("data-blog-category"));
    expect(shown).toEqual(["all", "explainer", "tips", "legislation", "practice", "new"]);
    expect(entryCategories([fakePost("a", "new"), fakeGuide("b"), fakePost("c", "new")]).map((item) => [item.key, item.count])).toEqual([
      ["explainer", 1],
      ["new", 2],
    ]);
    expect(entryCategories([])).toEqual([]);
  });

  it("has all nine, the newest large, and no way to Leren", () => {
    const { container } = renderUi(<BlogPage />);
    expect(container.querySelectorAll("[data-article-card]").length).toBe(9);
    expect(container.querySelector("[data-blog-count]")!.textContent).toBe("9 artikelen");
    const latest = container.querySelector("[data-blog-latest] [data-article-card]")!;
    expect(latest.getAttribute("href")).toBe(`/blog/${entries[0]!.slug}`);
    expect(latest.textContent).toContain("Nieuwste");
    expect(container.textContent).not.toContain("Leren");
    expect(container.querySelectorAll('a[href^="/leren"]').length).toBe(0);
  });

  it("in E: only the newest has a picture, the rest are rows; the categories are pills and the newsletter is under the list (O.27)", () => {
    const { container } = renderUi(<BlogPage />);
    expect(container.querySelectorAll("[data-blog-latest] [data-article-cover], [data-blog-latest] [data-example]").length).toBe(1);
    expect(container.querySelectorAll("[data-blog-list] [data-article-cover], [data-blog-list] [data-example]").length).toBe(0);
    expect(container.querySelectorAll("[data-blog-list] [data-article-card]").length).toBe(8);
    for (const pill of container.querySelectorAll("[data-blog-category]")) expect(pill.className).toContain("whitespace-nowrap");
    const list = container.querySelector("[data-blog-list]")!;
    const newsletter = container.querySelector("[data-newsletter=blog]")!;
    expect(list.compareDocumentPosition(newsletter) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(newsletter.id).toBe("nieuwsbrief");
  });

  it("show no fee for bemiddeling and do not say that planning is still to come (O.27, 0117)", () => {
    for (const slug of [...guideSlugs, ...postSlugs]) {
      const page = renderEntry(slug);
      const words = ownText(page);
      expect(words, slug).not.toMatch(/bemiddelingsvergoeding|vergoeding voor de bemiddeling|Daarna komt de planning/i);
      document.body.innerHTML = "";
    }
    expect(ownText(renderEntry("waarom-kordis-er-is"))).toContain("Inmiddels staat de planning er ook");
    document.body.innerHTML = "";
    const dossier = renderEntry("wat-een-dossier-is");
    expect(dossier.querySelector('[data-example="project-dossiers"]')).not.toBeNull();
    expect(ownText(dossier)).toContain("De uitkomst, de antwoorden en de prijs van dat dossier ziet het niet.");
    expect(dossier.querySelector("[data-article-hero] [data-article-cover]")).toBeNull();
  });

  it("shows the day it was checked on an explanation and the day it was placed on a post", () => {
    const { container } = renderUi(<BlogPage />);
    const card = (slug: string) => container.querySelector(`[data-article-card][href="/blog/${slug}"]`)!.textContent!;
    expect(card("twijfel")).toContain("Nagekeken op 30-12-2026");
    expect(card("klus-in-duitsland")).not.toContain("Nagekeken");
  });

  it("filters on Uitleg and other categories, opens one from ?categorie=, and searches", async () => {
    const { user, container } = renderUi(<BlogPage />);
    const shown = () => [...container.querySelectorAll("[data-article-card]")].map((card) => card.getAttribute("href"));
    await user.click(screen.getByRole("button", { name: /^Uitleg/ }));
    expect(shown().sort()).toEqual(guideSlugs.map((slug) => `/blog/${slug}`).sort());
    await user.click(screen.getByRole("button", { name: /^Wetgeving/ }));
    expect(shown()).toEqual(["/blog/rechtsvermoeden-en-dagprijs"]);
    await user.click(screen.getByRole("button", { name: "Wis de filters" }));
    await user.type(screen.getByRole("textbox", { name: "Zoek in Backstage" }), "zeilboot");
    expect(container.querySelector("[data-blog-empty]")!.textContent).toContain("Er is niets gevonden voor zeilboot.");

    const opened = render(
      <MemoryRouter initialEntries={["/blog?categorie=uitleg"]}>
        <BlogPage />
      </MemoryRouter>,
    ).container;
    expect(opened.querySelectorAll("[data-article-card]").length).toBe(5);
  });

  it("puts Backstage in the menu, and no longer Leren", () => {
    const keys = sheetNavigation().map((item) => item.key);
    expect(keys).toContain("site.nav.blog");
    expect(keys.some((key) => String(key).includes("learn"))).toBe(false);
  });
});

describe("an explanation in Backstage (A17)", () => {
  it("has Backstage › Uitleg, the version, the day it was checked, In het kort, the sources and the line about advice", () => {
    const page = renderEntry("werken-in-duitsland");
    const crumbs = within(page).getByRole("navigation", { name: "Kruimelpad" });
    expect(within(crumbs).getByRole("link", { name: "Backstage" })).toHaveAttribute("href", "/blog");
    expect(within(crumbs).getByRole("link", { name: "Uitleg" })).toHaveAttribute("href", "/blog?categorie=uitleg");
    expect(page.querySelector("[data-article-facts]")!.textContent).toContain("Nagekeken op");
    expect(page.querySelector("[data-summary]")).not.toBeNull();
    expect(page.querySelectorAll("[data-article-source]").length).toBeGreaterThan(0);
    expect(page.querySelector('[data-article-about="explainer"]')!.textContent).toContain("Versie");
    expect(page.querySelector("[data-blog-disclaimer]")!.textContent).toContain("Dit is uitleg en geen advies.");
    expect([...page.querySelectorAll("[data-blog-related] [data-article-card]")].map((card) => card.getAttribute("href"))).toEqual([
      "/blog/wat-een-dossier-is",
      "/blog/zelfstandig-of-in-dienst",
    ]);
  });

  it("is stale half a year after it was checked", () => {
    expect(staleAtBuild(fakeGuide("a", { lastCheckedAt: "2026-01-02" }))).toBe(true);
    expect(staleAtBuild(fakeGuide("b"))).toBe(false);
  });

  it("is an Article for search engines", () => {
    const ld = ldOf("twijfel") as { "@type": string; dateModified: string };
    expect(ld["@type"]).toBe("Article");
    expect(ld.dateModified).toBe("2026-12-30");
  });
});

describe("a post (A23)", () => {
  it("has the category as breadcrumb, the date, the writer, the sources, the explanation, related articles and the primary action", () => {
    const page = renderEntry("klus-in-duitsland");
    const crumbs = within(page).getByRole("navigation", { name: "Kruimelpad" });
    expect(within(crumbs).getByRole("link", { name: "Handige tips" })).toHaveAttribute("href", "/blog?categorie=tips");
    const facts = page.querySelector("[data-article-facts]")!.textContent!;
    expect(facts).toContain("20-12-2026");
    expect(facts).toContain("Door Kordis");
    expect(page.querySelectorAll("[data-article-source]").length).toBe(2);
    const pointer = page.querySelector('[data-post-pointer="guide"]')!;
    expect(pointer).toHaveAttribute("href", "/blog/werken-in-duitsland");
    expect(pointer.textContent).toContain("Lees de uitleg");
    expect(pointer.textContent).toContain("Werken in Duitsland");
    expect(page.querySelectorAll("[data-blog-related] [data-article-card]").length).toBe(3);
    expect(document.querySelector("section[data-layout=end] [data-cta=blog-post] a")).toHaveAttribute("href", "/pilot");
    expect(page.querySelector("[data-stale]")).toBeNull();
  });

  it("without rules, has no sources, and may point to a page of the site", () => {
    const page = renderEntry("waarom-kordis-er-is");
    expect(page.querySelector("[data-article-sources]")).toBeNull();
    const pointer = page.querySelector('[data-post-pointer="page"]')!;
    expect(pointer).toHaveAttribute("href", "/functies/mensen-en-dossiers");
    expect(pointer.textContent).toContain("Mensen en dossiers");
  });

  it("about rules, is stale after half a year; another post never", () => {
    expect(staleAtBuild(fakePost("a", "legislation", { aboutRules: true, date: "2026-01-02" }))).toBe(true);
    expect(staleAtBuild(fakePost("b", "practice", { date: "2026-01-02" }))).toBe(false);
  });

  it("puts related articles of the same category first", () => {
    const list = [fakePost("a", "tips"), fakePost("b", "new"), fakePost("c", "tips"), fakeGuide("d"), fakePost("e", "practice")];
    expect(relatedEntries(list[0]!, list).map((entry) => entry.slug)).toEqual(["c", "b", "d"]);
  });

  it("is a BlogPosting for search engines, with Kordis as the writer", () => {
    const tags = meta({ params: { slug: "rechtsvermoeden-en-dagprijs" } });
    expect(tags[0]).toEqual({ title: "Het rechtsvermoeden en je dagprijs | Kordis" });
    expect(tags.some((tag) => typeof tag === "object" && tag !== null && "script:ld+json" in tag)).toBe(false);
    const ld = ldOf("rechtsvermoeden-en-dagprijs") as { "@type": string; author: { "@type": string; name: string } };
    const page = renderEntry("rechtsvermoeden-en-dagprijs");
    expect(JSON.parse(page.querySelector("script[type='application/ld+json']")!.innerHTML)).toEqual(ld);
    expect(ld["@type"]).toBe("BlogPosting");
    expect(ld.author).toEqual({ "@type": "Organization", name: "Kordis" });
  });

  it("that does not exist, links to Backstage", () => {
    const page = renderEntry("bestaat-niet");
    expect(within(page).getByRole("heading", { level: 1 }).textContent).toBe("Dit artikel bestaat niet");
    expect(within(page).getByRole("link", { name: "Naar Backstage" })).toHaveAttribute("href", "/blog");
  });
});
