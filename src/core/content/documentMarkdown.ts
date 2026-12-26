import { Marked, Renderer, type Tokens } from "marked";

// The text of a document to sign (D3 3), from the Markdown the function filled in. HTML in it is shown as
// text, never run; a link is only its text. A document has its own heading of level 1. A single line break
// stays a line break, so the terms and the lines to sign under each other do not run into one paragraph, and
// a date (26-12-2026) never breaks at its hyphen. That is the display only: the stored Markdown and its hash
// do not change.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** A whole date of the documents, dd-mm-yyyy, and not a part of a longer number or word. */
const date = /\b\d{2}-\d{2}-\d{4}\b/g;

/** Wraps each date of a piece of HTML text in a span that does not break, as wholeDates does in the app. */
function keepDatesWhole(html: string): string {
  return html.replace(date, '<span class="whitespace-nowrap">$&</span>');
}

const marked = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    html: ({ text }) => escapeHtml(text),
    link({ tokens }) {
      return this.parser.parseInline(tokens);
    },
    image({ text }) {
      return escapeHtml(text);
    },
    // Only plain text: a text with tokens of its own renders them, and each of those passes here again.
    text(token: Tokens.Text | Tokens.Escape) {
      const html = Renderer.prototype.text.call(this, token);
      return "tokens" in token && token.tokens ? html : keepDatesWhole(html);
    },
  },
});

export function documentHtml(markdown: string): string {
  return marked.parse(markdown, { async: false });
}
