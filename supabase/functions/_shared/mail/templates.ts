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

/** The colours of the site (index.css): a mail looks like the Kordis a link page opens. */
export const mailColors = {
  paper: "#f8f6f1",
  card: "#ffffff",
  line: "#e3dfd5",
  tint: "#efedf9",
  text: "#17152b",
  secondary: "#4f4d63",
  muted: "#69677c",
  interactive: "#5b4ee6",
} as const;

/** Filled in by the sender (send.ts): the subject as the heading, and the links of the footer. */
export const HEADING_MARK = "<!--kordis:heading-->";
export const LINKS_MARK = "<!--kordis:links-->";

const font = `'Public Sans',Arial,Helvetica,sans-serif`;
const c = mailColors;

/**
 * A mail in template A Kaart (O.37, proef/bezoeker/mail-templates.html): the wordmark on paper, a white card with
 * the heading, the paragraphs, the rows in a light purple box, the button and the lines under it, and outside the
 * card the footer. The full link stands in the plain text only.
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
  const lines = (value: string) => escapeHtml(value).replaceAll("\n", "<br>");
  const p = (value: string, style = "") => `<p style="margin:0 0 16px;${style}">${lines(value)}</p>`;
  const box = rows.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;background:${c.tint};border-radius:10px;margin:4px 0 20px">${rows
        .map(
          ([label, value], index) =>
            `<tr><td style="padding:${index === 0 ? 12 : 9}px 8px ${index === rows.length - 1 ? 12 : 9}px 14px;${index > 0 ? `border-top:1px solid ${c.card};` : ""}color:${c.muted};font-size:14px;line-height:20px;vertical-align:top;white-space:nowrap">${lines(label)}</td><td style="padding:${index === 0 ? 12 : 9}px 14px ${index === rows.length - 1 ? 12 : 9}px 8px;${index > 0 ? `border-top:1px solid ${c.card};` : ""}color:${c.text};font-size:14px;line-height:20px">${lines(value)}</td></tr>`,
        )
        .join("")}</table>`
    : "";
  const action = button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 ${under.length ? 12 : 4}px"><tr><td style="background:${c.interactive};border-radius:10px"><a href="${escapeHtml(button.url)}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:${c.interactive};color:#ffffff;font-family:${font};font-size:15px;line-height:20px;font-weight:bold;text-decoration:none">${escapeHtml(button.label)}</a></td></tr></table>`
    : "";
  const underHtml = under.map((value) => p(value, `font-size:13px;line-height:20px;color:${c.muted}`)).join("");
  const brand = `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="24" height="24" align="center" style="width:24px;height:24px;background:${c.interactive};border-radius:6px;color:#ffffff;font-family:${font};font-size:14px;line-height:24px;font-weight:bold">K</td><td style="padding-left:8px;color:${c.text};font-family:${font};font-size:18px;line-height:24px;font-weight:bold">Kordis</td></tr></table>`;
  const footer = parts.footer.map((value) => p(value, `margin:0 0 8px;font-size:12.5px;line-height:19px;color:${c.muted}`)).join("");
  const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><style>@media (max-width:480px){.k-outer{padding:20px 10px!important}.k-card{padding:22px 18px!important}}</style></head><body style="margin:0;padding:0;background:${c.paper}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.paper}"><tr><td class="k-outer" align="center" style="padding:32px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:${font};font-size:15px;line-height:24px;color:${c.text}"><tr><td style="padding:0 6px 14px">${brand}</td></tr><tr><td class="k-card" style="background:${c.card};border:1px solid ${c.line};border-radius:14px;padding:28px">${HEADING_MARK}${parts.paragraphs
    .map((value) => p(value))
    .join("")}${box}${action}${underHtml}</td></tr><tr><td style="padding:20px 6px 0">${footer}${LINKS_MARK}</td></tr></table></td></tr></table></body></html>`;
  return { text, html };
}

/** The heading of a mail: its subject, at the top of the card. */
export function headingHtml(subject: string): string {
  return `<h1 style="margin:0 0 16px;font-family:${font};font-size:21px;line-height:28px;font-weight:bold;color:${c.text}">${escapeHtml(subject)}</h1>`;
}

/** The links under the footer: Voorwaarden, Privacyverklaring and, for a mail you can turn off, the preferences. */
export function linksHtml(links: Array<{ label: string; url: string }>): string {
  if (!links.length) return "";
  return `<p style="margin:4px 0 0;font-size:12.5px;line-height:19px">${links
    .map(
      ({ label, url }) =>
        `<a href="${escapeHtml(url)}" style="color:${c.secondary};font-weight:bold;text-decoration:none;margin-right:14px;white-space:nowrap">${escapeHtml(label)}</a>`,
    )
    .join("")}</p>`;
}
