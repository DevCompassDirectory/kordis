import { describe, expect, it } from "vitest";
import { compileContent, kindOf } from "./compile";

const learnHead = `---
title: De gezichtspunten
description: Waar een rechter naar kijkt.
group: rules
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
    expect(() => compileContent(withoutSource + "Tekst.", "content/leren/zonder-bron.md")).toThrow(
      /content\/leren\/zonder-bron\.md: .*sources/,
    );
  });

  it("stops on an article in Leren without the day it was checked", () => {
    expect(() => compileContent(withoutCheck + "Tekst.", "content/leren/zonder-datum.md")).toThrow(
      /content\/leren\/zonder-datum\.md: .*lastCheckedAt/,
    );
  });

  it("stops on an empty list of sources and on a source without a link or a day", () => {
    const empty = learnHead.replace(/sources:[\s\S]*?(?=---)/, "sources: []\n");
    expect(() => compileContent(empty, "content/leren/a.md")).toThrow(/minstens een bron/);
    const noUrl = learnHead.replace(/ {4}url: .*\n/, "");
    expect(() => compileContent(noUrl, "content/leren/a.md")).toThrow(/sources\.0\.url/);
    const noDay = learnHead.replace(/ {4}consultedAt: .*\n/, "");
    expect(() => compileContent(noDay, "content/leren/a.md")).toThrow(/sources\.0\.consultedAt/);
  });

  it("builds a complete article", () => {
    const built = compileContent(learnHead + "Het antwoord in het kort.", "content/leren/gezichtspunten.md");
    expect(built.kind).toBe("learn");
    expect(built.slug).toBe("gezichtspunten");
    expect(built.meta).toMatchObject({ version: "2027.1", lastCheckedAt: "2026-12-10", related: [] });
  });
});

describe("the head per kind", () => {
  it("takes the kind from the folder", () => {
    expect(kindOf("/a/content/leren/x.md")).toEqual({ kind: "learn", slug: "x" });
    expect(kindOf("content/blog/y.md")).toEqual({ kind: "post", slug: "y" });
    expect(kindOf("content/juridisch/voorwaarden.md")).toEqual({ kind: "legal", slug: "voorwaarden" });
    expect(() => compileContent("---\ntitle: x\n---\n", "content/elders/z.md")).toThrow(/leren, blog of juridisch/);
  });

  it("requires a date, a writer and a category on a post, and a version on a legal text", () => {
    expect(() => compileContent("---\ntitle: T\ndescription: D\n---\n", "content/blog/a.md")).toThrow(/date.*author.*category/);
    expect(() => compileContent("---\ntitle: T\neffectiveFrom: 2026-12-31\n---\n", "content/juridisch/a.md")).toThrow(/version/);
    const post = compileContent(
      "---\ntitle: T\ndescription: D\ndate: 2026-12-01\nauthor: Pascal Meers\ncategory: regels\n---\nTekst.",
      "content/blog/a.md",
    );
    expect(post.meta).toMatchObject({ aboutRules: false });
  });

  it("refuses a file without a head, a day that is not a day, and a heading of level 1", () => {
    expect(() => compileContent("Alleen tekst.", "content/blog/a.md")).toThrow(/kop tussen ---/);
    expect(() => compileContent(learnHead.replace("2026-12-10\nsources", "10-12-2026\nsources"), "content/leren/a.md")).toThrow(/lastCheckedAt/);
    expect(() => compileContent(learnHead + "# Titel", "content/leren/a.md")).toThrow(/niveau 1/);
  });
});

describe("the body", () => {
  it("never runs HTML written in the Markdown", () => {
    const built = compileContent(learnHead + '<script>alert(1)</script>\n\nTekst met <b onclick="x">vet</b>.', "content/leren/a.md");
    const html = built.parts.map((part) => part.html).join("");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<b ");
    expect(html).toContain("&lt;script&gt;");
  });

  it("splits off the two separate blocks, in order", () => {
    const body = "Uitleg.\n\n::: open\nDe regel verandert nog.\n:::\n\nMeer uitleg.\n\n::: kordis\nIn Kordis staat dit in het dossier.\n:::\n";
    const built = compileContent(learnHead + body, "content/leren/a.md");
    expect(built.parts.map((part) => part.kind)).toEqual(["text", "open", "text", "kordis"]);
    expect(built.parts[1]!.html).toContain("De regel verandert nog.");
  });

  it("refuses a block that is not closed, unknown or inside another", () => {
    expect(() => compileContent(learnHead + "::: open\nTekst.", "content/leren/a.md")).toThrow(/niet gesloten/);
    expect(() => compileContent(learnHead + "::: tip\nTekst.\n:::", "content/leren/a.md")).toThrow(/onbekend blok/);
    expect(() => compileContent(learnHead + "::: open\n::: kordis\n:::\n:::", "content/leren/a.md")).toThrow(/in een ander blok/);
    expect(() => compileContent(learnHead + "Tekst.\n:::", "content/leren/a.md")).toThrow(/niet open/);
  });

  it("wraps a table so it scrolls sideways, and marks an outside link", () => {
    const body = "| Land | Regel |\n|---|---|\n| Duitsland | A1 |\n\nZie [de bron](https://example.org) en [Contact](/contact).";
    const html = compileContent(learnHead + body, "content/leren/a.md").parts[0]!.html;
    expect(html).toContain('<div data-table-scroll=""><table>');
    expect(html).toContain('<a href="https://example.org" target="_blank" rel="noreferrer">');
    expect(html).toContain('<a href="/contact">');
  });

  it("counts the reading time at 200 words a minute, rounded up, at least one", () => {
    expect(compileContent(learnHead + "Kort.", "content/leren/a.md").readingMinutes).toBe(1);
    const words = Array.from({ length: 401 }, () => "woord").join(" ");
    expect(compileContent(learnHead + words, "content/leren/a.md").readingMinutes).toBe(3);
  });
});

describe("Op deze pagina", () => {
  it("gives each subheading an anchor and lists the subheadings of level 2 with the two blocks in order", () => {
    const body = "Kort.\n\n## De négen punten\n\nTekst.\n\n### Klein\n\n::: open\nOpen.\n:::\n\n## Een voorbeeld uit de sector\n\n::: kordis\nKordis.\n:::";
    const built = compileContent(learnHead + body, "content/leren/a.md");
    expect(built.parts[0]!.html).toContain('<h2 id="de-negen-punten">De négen punten</h2>');
    expect(built.parts[0]!.html).toContain('<h3 id="klein">');
    expect(built.toc).toEqual([
      { kind: "heading", id: "de-negen-punten", text: "De négen punten" },
      { kind: "open" },
      { kind: "heading", id: "een-voorbeeld-uit-de-sector", text: "Een voorbeeld uit de sector" },
      { kind: "kordis" },
    ]);
  });

  it("refuses two subheadings with the same anchor, or one the page uses itself", () => {
    expect(() => compileContent(learnHead + "## Punt\n\n## Punt", "content/leren/a.md")).toThrow(/hetzelfde anker/);
    expect(() => compileContent(learnHead + "## Bronnen", "content/leren/a.md")).toThrow(/hetzelfde anker/);
  });
});
