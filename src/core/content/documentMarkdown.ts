import { Marked } from "marked";

// The text of a document to sign (D3 3), from the Markdown the function filled in. HTML in it is shown as
// text, never run; a link is only its text. A document has its own heading of level 1.
function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const marked = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escapeHtml(text),
    link({ tokens }) {
      return this.parser.parseInline(tokens);
    },
    image({ text }) {
      return escapeHtml(text);
    },
  },
});

export function documentHtml(markdown: string): string {
  return marked.parse(markdown, { async: false });
}
