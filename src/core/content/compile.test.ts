import { describe, expect, it } from "vitest";
import { compileContent, isDraft, kindOf } from "./compile";

const learnHead = `---
title: De gezichtspunten
description: Waar een rechter naar kijkt.
version: "2027.1"
lastCheckedAt: 2026-12-10
sources:
  - name: Hoge Raad 24 maart 2023
    url: https://example.org/hr
    consultedAt: 2026-12-10
---
`;

const withoutSource = learnHead.replace(/sources:[\s\S]*?(?=---)/, "");
const withoutCheck = learnHead.replace(/lastCheckedAt: .*\n/, "");

describe("the check of V.12: an article without a source or a check date does not build", () => {
  it("stops on an article in Leren without a source, naming the file and the field", () => {
    expect(() => compileContent(withoutSource + "Tekst.", "content/uitleg/zonder-bron.md")).toThrow(/content\/uitleg\/zonder-bron\.md: .*sources/);
  });

  it("stops on an article in Leren without the day it was checked", () => {
    expect(() => compileContent(withoutCheck + "Tekst.", "content/uitleg/zonder-datum.md")).toThrow(
      /content\/uitleg\/zonder-datum\.md: .*lastCheckedAt/,
    );
  });

  it("stops on an empty list of sources and on a source without a link or a day", () => {
    const empty = learnHead.replace(/sources:[\s\S]*?(?=---)/, "sources: []\n");
    expect(() => compileContent(empty, "content/uitleg/a.md")).toThrow(/minstens een bron/);
    const noUrl = learnHead.replace(/ {4}url: .*\n/, "");
    expect(() => compileContent(noUrl, "content/uitleg/a.md")).toThrow(/sources\.0\.url/);
    const noDay = learnHead.replace(/ {4}consultedAt: .*\n/, "");
    expect(() => compileContent(noDay, "content/uitleg/a.md")).toThrow(/sources\.0\.consultedAt/);
  });

  it("builds a complete article", () => {
    const built = compileContent(learnHead + "Het antwoord in het kort.", "content/uitleg/gezichtspunten.md");
    expect(built.kind).toBe("learn");
    expect(built.slug).toBe("gezichtspunten");
    expect(built.meta).toMatchObject({
      version: "2027.1",
      lastCheckedAt: "2026-12-10",
      related: [],
    });
  });
});

describe("the head per kind", () => {
  it("takes the kind from the folder", () => {
    expect(kindOf("/a/content/uitleg/x.md")).toEqual({
      kind: "learn",
      slug: "x",
    });
    expect(kindOf("content/blog/y.md")).toEqual({ kind: "post", slug: "y" });
    expect(kindOf("content/juridisch/voorwaarden.md")).toEqual({
      kind: "legal",
      slug: "voorwaarden",
    });
    expect(() => compileContent("---\ntitle: x\n---\n", "content/elders/z.md")).toThrow(/uitleg, blog of juridisch/);
  });

  it("requires a date and a category on a post, and a version on a legal text; the writer is Kordis unless named", () => {
    expect(() => compileContent("---\ntitle: T\ndescription: D\n---\n", "content/blog/a.md")).toThrow(/date.*category/);
    expect(() => compileContent("---\ntitle: T\neffectiveFrom: 2026-12-31\n---\n", "content/juridisch/a.md")).toThrow(/version/);
    const post = compileContent("---\ntitle: T\ndescription: D\ndate: 2026-12-01\ncategory: tips\n---\nTekst.", "content/blog/a.md");
    expect(post.meta).toMatchObject({ aboutRules: false, author: "Kordis" });
  });

  it("refuses a file without a head, a day that is not a day, and a heading of level 1", () => {
    expect(() => compileContent("Alleen tekst.", "content/blog/a.md")).toThrow(/kop tussen ---/);
    expect(() => compileContent(learnHead.replace("2026-12-10\nsources", "10-12-2026\nsources"), "content/uitleg/a.md")).toThrow(/lastCheckedAt/);
    expect(() => compileContent(learnHead + "# Titel", "content/uitleg/a.md")).toThrow(/niveau 1/);
  });
});

describe("the body", () => {
  it("never runs HTML written in the Markdown", () => {
    const built = compileContent(learnHead + '<script>alert(1)</script>\n\nTekst met <b onclick="x">vet</b>.', "content/uitleg/a.md");
    const html = built.parts.map((part) => part.html).join("");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<b ");
    expect(html).toContain("&lt;script&gt;");
  });

  it("splits off the two separate blocks, in order", () => {
    const body = "Uitleg.\n\n::: open\nDe regel verandert nog.\n:::\n\nMeer uitleg.\n\n::: kordis\nIn Kordis staat dit in het dossier.\n:::\n";
    const built = compileContent(learnHead + body, "content/uitleg/a.md");
    expect(built.parts.map((part) => part.kind)).toEqual(["text", "open", "text", "kordis"]);
    expect(built.parts[1]!.html).toContain("De regel verandert nog.");
  });

  it("refuses a block that is not closed, unknown or inside another", () => {
    expect(() => compileContent(learnHead + "::: open\nTekst.", "content/uitleg/a.md")).toThrow(/niet gesloten/);
    expect(() => compileContent(learnHead + "::: tip\nTekst.\n:::", "content/uitleg/a.md")).toThrow(/onbekend blok/);
    expect(() => compileContent(learnHead + "::: open\n::: kordis\n:::\n:::", "content/uitleg/a.md")).toThrow(/in een ander blok/);
    expect(() => compileContent(learnHead + "Tekst.\n:::", "content/uitleg/a.md")).toThrow(/niet open/);
  });

  it("wraps a table so it scrolls sideways, and marks an outside link", () => {
    const body = "| Land | Regel |\n|---|---|\n| Duitsland | A1 |\n\nZie [de bron](https://example.org) en [Contact](/contact).";
    const html = compileContent(learnHead + body, "content/uitleg/a.md").parts[0]!.html;
    expect(html).toContain('<div data-table-scroll=""><table>');
    expect(html).toContain('<a href="https://example.org" target="_blank" rel="noreferrer">');
    expect(html).toContain('<a href="/contact">');
  });

  it("counts the reading time at 200 words a minute, rounded up, at least one", () => {
    expect(compileContent(learnHead + "Kort.", "content/uitleg/a.md").readingMinutes).toBe(1);
    const words = Array.from({ length: 401 }, () => "woord").join(" ");
    expect(compileContent(learnHead + words, "content/uitleg/a.md").readingMinutes).toBe(3);
  });
});

describe("Op deze pagina", () => {
  it("gives each subheading an anchor and lists the subheadings of level 2 with the two blocks in order", () => {
    const body =
      "Kort.\n\n## De négen punten\n\nTekst.\n\n### Klein\n\n::: open\nOpen.\n:::\n\n## Een voorbeeld uit de sector\n\n::: kordis\nKordis.\n:::";
    const built = compileContent(learnHead + body, "content/uitleg/a.md");
    expect(built.parts[0]!.html).toContain('<h2 id="de-negen-punten">De négen punten</h2>');
    expect(built.parts[0]!.html).toContain('<h3 id="klein">');
    expect(built.toc).toEqual([
      { kind: "heading", id: "de-negen-punten", text: "De négen punten" },
      { kind: "open" },
      {
        kind: "heading",
        id: "een-voorbeeld-uit-de-sector",
        text: "Een voorbeeld uit de sector",
      },
      { kind: "kordis" },
    ]);
  });

  it("refuses two subheadings with the same anchor, or one the page uses itself", () => {
    expect(() => compileContent(learnHead + "## Punt\n\n## Punt", "content/uitleg/a.md")).toThrow(/hetzelfde anker/);
    expect(() => compileContent(learnHead + "## Bronnen", "content/uitleg/a.md")).toThrow(/hetzelfde anker/);
  });
});

describe("a post", () => {
  const head = (extra: string) => `---\ntitle: T\ndescription: D\ndate: 2026-12-20\nauthor: Pascal Meers\n${extra}---\nTekst.`;

  it("has one of the five categories", () => {
    expect(() => compileContent(head("category: regels\n"), "content/blog/a.md")).toThrow(/category/);
    expect(compileContent(head("category: legislation\n"), "content/blog/a.md").meta).toMatchObject({ category: "legislation" });
  });

  it("about rules, needs a source and an article in Leren", () => {
    expect(() => compileContent(head("category: legislation\naboutRules: true\n"), "content/blog/a.md")).toThrow(/sources.*learn/s);
    const ok = head(
      "category: legislation\naboutRules: true\nlearn: rechtsvermoeden\nsources:\n  - name: Rijksoverheid\n    url: https://www.rijksoverheid.nl/a\n    consultedAt: 2026-12-20\n",
    );
    expect(compileContent(ok, "content/blog/a.md").meta).toMatchObject({
      sources: [{ name: "Rijksoverheid" }],
    });
  });
});

describe("anchors (V.18)", () => {
  it("refuses a heading of any level with an anchor the page itself uses", () => {
    const file = "/x/content/uitleg/a.md";
    const head =
      "---\ntitle: A\ndescription: B\nversion: '1'\nlastCheckedAt: 2026-12-20\nsources:\n  - name: S\n    url: https://example.org\n    consultedAt: 2026-12-20\n---\n";
    expect(() => compileContent(`${head}### Inhoud\n\nTekst.`, file)).toThrow(/anker/);
  });
});

describe("concepts (V.18)", () => {
  it("knows a concept by draft: true in its head, and only there", () => {
    expect(isDraft("---\ntitle: A\ndraft: true\n---\nTekst")).toBe(true);
    expect(isDraft("---\ntitle: A\ndraft: false\n---\nTekst")).toBe(false);
    expect(isDraft("---\ntitle: A\n---\ndraft: true")).toBe(false);
    // Read as YAML, as the head itself: the same answer as the schema.
    expect(isDraft("---\r\ntitle: A\r\ndraft: true\r\n---\r\nTekst")).toBe(true);
    expect(isDraft("---\ntitle: A\ndraft: true # nog niet af\n---\nTekst")).toBe(true);
    expect(isDraft("---\ntitle: A\ndescription: |\n  draft: true\n---\nTekst")).toBe(false);
  });
});
