import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import example from "~/dev/content/uitleg/voorbeeld.md";
import { renderUi } from "~/test/render";
import { ArticleHeader } from "./ArticleHeader";
import { ArticleSources } from "./ArticleSources";
import { ProseParts } from "~/core/content/Prose";
import { StaleNotice } from "./StaleNotice";

if (example.kind !== "learn") throw new Error("the example is an explanation");
const { meta } = example;

describe("ArticleHeader", () => {
  it("shows Backstage › Uitleg as a breadcrumb, the reading time, the version and the day it was checked (A17 3)", () => {
    renderUi(
      <ArticleHeader
        kind="learn"
        title={meta.title}
        readingMinutes={1}
        version="2027.1"
        lastCheckedAt="2026-12-10"
        category={{ label: "Uitleg", href: "/blog?categorie=uitleg" }}
        blogHref="/blog"
      />,
    );
    const crumbs = screen.getByRole("navigation", { name: "Kruimelpad" });
    expect(within(crumbs).getByRole("link", { name: "Backstage" })).toHaveAttribute("href", "/blog");
    expect(within(crumbs).getByRole("link", { name: "Uitleg" })).toHaveAttribute("href", "/blog?categorie=uitleg");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(meta.title);
    const facts = document.querySelector("[data-article-facts]")!.textContent;
    expect(facts).toContain("1 minuut lezen");
    expect(facts).toContain("Versie 2027.1");
    expect(facts).toContain("Nagekeken op 10-12-2026");
  });

  it("shows the date, the writer and the reading time of a post, and the version of a legal text", () => {
    const { unmount } = renderUi(<ArticleHeader kind="post" title="Bericht" date="2026-12-01" author="Pascal Meers" readingMinutes={4} />);
    expect(document.querySelector("[data-article-facts]")!.textContent).toBe("01-12-2026Door Pascal Meers4 minuten lezen");
    unmount();
    renderUi(<ArticleHeader kind="legal" title="Voorwaarden" version="2026-12" effectiveFrom="2026-12-31" />);
    expect(document.querySelector("[data-article-facts]")!.textContent).toBe("Versie 2026-12Geldt vanaf 31-12-2026");
  });
});

describe("ProseParts", () => {
  it("renders the explanation and the two separate blocks with their heading", () => {
    renderUi(<ProseParts parts={example.parts} />);
    const open = document.querySelector('[data-aside="open"]')!;
    const kordis = document.querySelector('[data-aside="kordis"]')!;
    expect(within(open as HTMLElement).getByRole("heading", { level: 2 })).toHaveTextContent("Wat niet vaststaat");
    expect(within(kordis as HTMLElement).getByRole("heading", { level: 2 })).toHaveTextContent("Zo werkt dit in Kordis");
    expect(open.compareDocumentPosition(kordis) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.querySelector("[data-prose] [data-table-scroll] table")).not.toBeNull();
    expect(screen.getByRole("link", { name: "link naar Contact" })).toHaveAttribute("href", "/contact");
  });
});

describe("ArticleSources", () => {
  it("lists every source with its link and the day it was consulted", () => {
    renderUi(<ArticleSources sources={meta.sources} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Bronnen");
    const items = document.querySelectorAll("[data-article-source]");
    expect(items).toHaveLength(2);
    expect(within(items[0] as HTMLElement).getByRole("link", { name: "Een eerste bron (opent in een nieuw tabblad)" })).toHaveAttribute("href", "https://example.org/bron-een");
    expect(items[0]!.textContent).toContain("Geraadpleegd op 05-01-2026");
  });
});

describe("StaleNotice", () => {
  it("is in the prerendered page when it was stale at build time, and absent when it was not", () => {
    const stale = renderToString(<MemoryRouter><StaleNotice kind="learn" since="2026-01-05" staleAtBuild /></MemoryRouter>);
    expect(stale).toContain("langer dan een half jaar geleden nagekeken");
    const fresh = renderToString(<MemoryRouter><StaleNotice kind="learn" since="2020-01-01" staleAtBuild={false} /></MemoryRouter>);
    expect(fresh).not.toContain("data-stale");
  });

  it("looks again at today's date in the browser", () => {
    const { unmount } = renderUi(<StaleNotice kind="learn" since="2020-01-01" staleAtBuild={false} />);
    expect(document.querySelector('[data-stale="learn"]')).not.toBeNull();
    unmount();
    renderUi(<StaleNotice kind="learn" since="2999-01-01" staleAtBuild />);
    expect(document.querySelector("[data-stale]")).toBeNull();
  });

  it("points a post about rules to the explanation", () => {
    renderUi(<StaleNotice kind="post" since="2020-01-01" learnHref="/blog/gezichtspunten" />);
    expect(screen.getByText(/De regels kunnen sindsdien zijn veranderd/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lees de uitleg" })).toHaveAttribute("href", "/blog/gezichtspunten");
  });
});

describe("the sources open elsewhere", () => {
  it("opens a source on another site in a new tab, and a page of the site in the same tab", () => {
    const { container } = render(
      <ArticleSources
        sources={[
          { name: "Rijksoverheid", url: "https://www.rijksoverheid.nl/a", consultedAt: "2026-12-20" },
          { name: "Mensen en dossiers", url: "/functies/mensen-en-dossiers", consultedAt: "2026-12-20" },
        ]}
      />,
    );
    const [outside, inside] = container.querySelectorAll("[data-article-source] a");
    expect(outside).toHaveAttribute("target", "_blank");
    expect(outside).toHaveAttribute("rel", "noreferrer");
    expect(outside!.textContent).toContain("opent in een nieuw tabblad");
    expect(inside).not.toHaveAttribute("target");
  });
});
