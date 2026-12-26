// The text of a document to sign (D3 3): a single line break stays a line break, HTML is shown as text, a
// link is only its text, and a date never breaks at its hyphen. Only the display: the Markdown itself, which
// the hash of the document is made from, is not changed.
import { describe, expect, it } from "vitest";
import { documentHtml } from "./documentMarkdown";

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

describe("documentHtml", () => {
  it("keeps a single line break, so the lines to sign stand under each other", () => {
    const markdown =
      "## 13. Ondertekening\n\nVoor de opdrachtgever: Petra Jansen\nVoor de opdrachtnemer: Mark de Wit\n\nGetekend in Kordis.";
    const html = documentHtml(markdown);
    expect(html).toContain("Petra Jansen<br>Voor de opdrachtnemer");
    expect(html).toContain("<p>Getekend in Kordis.</p>");
    expect(markdown).not.toContain("<br>");
  });

  it("shows HTML as text and a link as its text only", () => {
    const html = documentHtml(
      'Tekst <script>alert("x")</script>\n\n[de bron](https://example.org)',
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<a ");
    expect(html).toContain("de bron");
  });

  it("keeps a date whole in the display, while the Markdown and its hash stay the same", async () => {
    const markdown =
      "## 3. De klus\n\nVan 11-01-2027 tot en met **18-01-2027**.\nVastgelegd door Pascal Meers op 26-12-2026.\n\n- Getekend op 26-12-2026\n\nKenmerk 12-34-567890 en `26-12-2026` in code.";
    const copy = `${markdown}`;
    const before = await sha256(markdown);
    const html = documentHtml(markdown);
    const whole = (day: string) =>
      `<span class="whitespace-nowrap">${day}</span>`;
    expect(html).toContain(`Van ${whole("11-01-2027")} tot en met`);
    expect(html).toContain(`<strong>${whole("18-01-2027")}</strong>`);
    expect(html).toContain(`Pascal Meers op ${whole("26-12-2026")}.`);
    expect(html).toContain(`<li>Getekend op ${whole("26-12-2026")}</li>`);
    // Each date once, never wrapped twice; a longer number and code stay as they are.
    expect(html.match(/whitespace-nowrap/g)).toHaveLength(4);
    expect(html).toContain("Kenmerk 12-34-567890 en");
    expect(html).toContain("<code>26-12-2026</code>");
    // What the hash is made from has not changed.
    expect(markdown).toBe(copy);
    expect(markdown).not.toContain("<span");
    expect(await sha256(markdown)).toBe(before);
  });
});
