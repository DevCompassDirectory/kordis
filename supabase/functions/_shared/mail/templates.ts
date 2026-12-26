// The mails, from KORDIS-TEKSTEN-MAILS through nl.json (ARCHITECTUUR 3.23). A text with {name} gets
// its value here. There is never a price or an outcome in a mail (TEKSTEN-MAILS 0).
import texts from "./nl.json" with { type: "json" };

type MailKey = keyof typeof texts.mails;

export function mailText(key: MailKey, field: "subject" | "body" | "button" = "body", values: Record<string, string> = {}): string {
  const shared: Record<string, string> = { term: texts.shared["site.contact.term"] };
  const template = texts.mails[key][field];
  return template.replace(/\{(\w+)\}/g, (all, name: string) => values[name] ?? shared[name] ?? all);
}

export function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

/**
 * A plain mail: paragraphs, optional rows of a label and a value, an optional button with optional lines under it
 * (such as mail.validUntil), and the footer.
 */
export function render(parts: {
  paragraphs: string[];
  rows?: Array<[string, string]>;
  button?: { label: string; url: string };
  underButton?: string[];
  footer: string[];
}) {
  const rows = parts.rows ?? [];
  const button = parts.button;
  const under = button ? (parts.underButton ?? []) : [];
  const text = [
    ...parts.paragraphs,
    ...(button ? [`${button.label}: ${button.url}`] : []),
    ...under,
    ...(rows.length ? [rows.map(([label, value]) => `${label}: ${value}`).join("\n")] : []),
    "--",
    ...parts.footer,
  ].join("\n\n");
  const p = (value: string, style = "") => `<p style="margin:0 0 16px;${style}">${escapeHtml(value).replaceAll("\n", "<br>")}</p>`;
  const table = rows.length
    ? `<table style="border-collapse:collapse;margin:0 0 16px">${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:4px 16px 4px 0;color:#5b6270;vertical-align:top">${escapeHtml(label)}</td><td style="padding:4px 0">${escapeHtml(value).replaceAll("\n", "<br>")}</td></tr>`,
        )
        .join("")}</table>`
    : "";
  const link = button
    ? `<p style="margin:0 0 24px"><a href="${escapeHtml(button.url)}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#4a4ccb;color:#ffffff;text-decoration:none;font-weight:bold">${escapeHtml(button.label)}</a></p><p style="margin:0 0 16px;font-size:13px;line-height:20px;color:#5b6270">${escapeHtml(button.url)}</p>`
    : "";
  const underHtml = under.map((value) => p(value, "font-size:13px;line-height:20px;color:#5b6270")).join("");
  const html = `<!doctype html><html lang="nl"><body style="font-family:Arial,sans-serif;font-size:15px;line-height:24px;color:#1b1f27">${parts.paragraphs
    .map((value) => p(value))
    .join("")}${table}${link}${underHtml}${parts.footer.map((value) => p(value, "font-size:12px;line-height:18px;color:#5b6270")).join("")}</body></html>`;
  return { text, html };
}
