// The layout of a longer pdf, for the bundle (step 2.16, ARCHITECTUUR 3.78). renderPdf in confirmation.ts
// stays as it is, so the assignment confirmation does not change by a byte. This one knows a little more:
//
//   # Title         a section: it starts on a new page, except the first
//   ## Heading      ### Subheading
//   - item          a line of a list, as one block of lines that each start with "- "
//   toc: Name|3     a line of the contents, with its page on the right
//   plain text      a paragraph; a single line break inside it stays a line break
//
// The fonts are the standard ones of pdf, as for the confirmation: they know Windows-1252 and nothing more.
import { PDFDocument, type PDFFont, type PDFPage, StandardFonts, rgb } from "pdf-lib";

export interface Fonts {
  regular: PDFFont;
  bold: PDFFont;
}

export const PAGE = { width: 595.28, height: 841.89, margin: 56 } as const;
const ink = rgb(0.1, 0.1, 0.1);
const muted = rgb(0.42, 0.42, 0.42);

// What Windows-1252 has above Latin-1: the standard font draws these too.
const extra = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
// Letters that do not break down into a letter and an accent.
const base: Record<string, string> = { Ł: "L", ł: "l", Đ: "D", đ: "d", Ħ: "H", ħ: "h", ı: "i", Ŀ: "L", ŀ: "l", Ŋ: "N", ŋ: "n", Ŧ: "T", ŧ: "t" };
const known = (c: string) => c === "\n" || (c >= " " && c <= "~") || (c >= "\u00a0" && c <= "\u00ff") || extra.includes(c);

/**
 * Only what the standard font can draw, without losing a name: a letter it does not know becomes the letter
 * without its accent (Wiśniewski becomes Wisniewski, Łukasz Lukasz). Only what has no such letter goes.
 */
export const winAnsi = (value: string) =>
  Array.from(value.normalize("NFC"))
    .map((c) => {
      if (known(c)) return c;
      if (base[c]) return base[c];
      const plain = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      return Array.from(plain).every(known) ? plain : "";
    })
    .join("");

export async function embedFonts(pdf: PDFDocument): Promise<Fonts> {
  return { regular: await pdf.embedFont(StandardFonts.Helvetica), bold: await pdf.embedFont(StandardFonts.HelveticaBold) };
}

function wrap(value: string, font: PDFFont, size: number, width: number): string[] {
  const out: string[] = [];
  for (const paragraph of value.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > width && line) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  return out;
}

/** Where each section (# Title) begins: its title and the index of its first page in the list of pages. */
export interface Written {
  pages: PDFPage[];
  sections: Array<{ title: string; page: number }>;
}

/** Writes the markdown into the pdf, from a new page. Returns the pages it made and where each section starts. */
export function writeMarkdown(pdf: PDFDocument, fonts: Fonts, markdown: string): Written {
  const { width, height, margin } = PAGE;
  const column = width - 2 * margin;
  const pages: PDFPage[] = [];
  const sections: Written["sections"] = [];
  let page = pdf.addPage([width, height]);
  pages.push(page);
  let y = height - margin;
  let first = true;
  const newPage = () => {
    page = pdf.addPage([width, height]);
    pages.push(page);
    y = height - margin;
  };
  // Leave room for the page number at the bottom.
  const draw = (line: string, font: PDFFont, size: number, gap: number, x: number = margin, color = ink) => {
    if (y - size < margin + 18) newPage();
    page.drawText(line, { x, y: y - size, size, font, color });
    y -= size + gap;
  };

  for (const block of winAnsi(markdown).split(/\n{2,}/)) {
    const heading = block.match(/^(#{1,3}) (.*)$/);
    if (heading) {
      const level = heading[1]!.length;
      if (level === 1) {
        if (!first) newPage();
        sections.push({ title: heading[2]!, page: pages.length - 1 });
      }
      const size = level === 1 ? 18 : level === 2 ? 13 : 11.5;
      y -= level === 1 ? 0 : level === 2 ? 10 : 6;
      // A heading does not stay alone at the bottom of a page.
      if (y - size - 40 < margin + 18) newPage();
      for (const line of wrap(heading[2]!, fonts.bold, size, column)) draw(line, fonts.bold, size, 4);
      y -= level === 1 ? 8 : 3;
      first = false;
      continue;
    }
    first = false;
    const lines = block.split("\n");
    if (lines.every((l) => l.startsWith("toc: "))) {
      for (const l of lines) {
        const [name, number] = l.slice(5).split("|");
        if (y - 10.5 < margin + 18) newPage();
        page.drawText(name ?? "", { x: margin, y: y - 10.5, size: 10.5, font: fonts.regular, color: ink });
        const n = number ?? "";
        page.drawText(n, { x: width - margin - fonts.regular.widthOfTextAtSize(n, 10.5), y: y - 10.5, size: 10.5, font: fonts.regular, color: ink });
        y -= 16;
      }
      y -= 8;
      continue;
    }
    if (lines.every((l) => l.startsWith("- "))) {
      for (const l of lines) {
        const wrapped = wrap(l.slice(2), fonts.regular, 10.5, column - 14);
        wrapped.forEach((line, i) => {
          if (i === 0) {
            if (y - 10.5 < margin + 18) newPage();
            page.drawText("•", { x: margin + 2, y: y - 10.5, size: 10.5, font: fonts.regular, color: ink });
          }
          draw(line, fonts.regular, 10.5, 4, margin + 14);
        });
        y -= 2;
      }
      y -= 6;
      continue;
    }
    for (const line of wrap(block, fonts.regular, 10.5, column)) draw(line, fonts.regular, 10.5, 4);
    y -= 8;
  }
  return { pages, sections };
}

/** The number at the foot of each page that is ours. Pages of an attached document stay as they were signed. */
export function numberPages(pages: PDFPage[], fonts: Fonts, label: (page: number, total: number) => string) {
  pages.forEach((page, i) => {
    const value = winAnsi(label(i + 1, pages.length));
    const size = 9;
    page.drawText(value, {
      x: PAGE.width - PAGE.margin - fonts.regular.widthOfTextAtSize(value, size),
      y: PAGE.margin - 24,
      size,
      font: fonts.regular,
      color: muted,
    });
  });
}

/** Adds every page of another pdf behind ours, unchanged. */
export async function appendPdf(pdf: PDFDocument, bytes: Uint8Array): Promise<void> {
  const other = await PDFDocument.load(bytes);
  for (const page of await pdf.copyPages(other, other.getPageIndices())) pdf.addPage(page);
}
