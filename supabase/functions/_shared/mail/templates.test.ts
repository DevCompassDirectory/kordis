import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../../src/core/routing/paths.ts";
import { finishMail, PRIVACY_PATH, SETTINGS_PATH, TERMS_PATH, type Mail } from "./send.ts";
import { HEADING_MARK, LINKS_MARK, mailColors, render } from "./templates.ts";

const URL_ = "https://k.example/klus/abc";

function mail(subject = "Dijkman Events nodigt je uit"): Mail {
  const { text, html } = render({
    paragraphs: ["Ilse Verhoef vraagt je voor Lichtfestival."],
    rows: [
      ["ma 11 jan", "08:00 tot 18:00 · Podiumbouwer"],
      ["di 12 jan", "08:00 tot 18:00 · Podiumbouwer"],
    ],
    button: { label: "Klus bekijken", url: URL_ },
    underButton: ["Deze link is geldig tot 09-01-2027."],
    footer: ["Kordis legt vast wat opdrachtgevers en zzp'ers met elkaar afspreken."],
  });
  return { kind: "job.invite", to: "sven@voorbeeld.nl", subject, text, html };
}

describe("template A Kaart (O.37)", () => {
  it("de knop in de kleur van de site, zonder de oude kleuren", () => {
    const { html } = mail();
    expect(mailColors.interactive).toBe("#5b4ee6");
    expect(html).toContain(`background:#5b4ee6`);
    expect(html).not.toContain("#4a4ccb");
    expect(html).not.toContain("#5b6270");
  });

  it("de volle link staat alleen in de knop, en wel in de platte tekst", () => {
    const { html, text } = mail();
    expect(html.split(URL_)).toHaveLength(2);
    expect(html).toContain(`href="${URL_}"`);
    expect(text).toContain(`Klus bekijken: ${URL_}`);
  });

  it("de rijen in het lichtpaarse vak, op papier en in een witte kaart", () => {
    const { html } = mail();
    expect(html).toContain(`background:${mailColors.tint}`);
    expect(html).toContain(`background:${mailColors.paper}`);
    expect(html).toContain("ma 11 jan");
    expect(html.indexOf("ma 11 jan")).toBeLessThan(html.indexOf("Klus bekijken"));
    expect(html).toContain(HEADING_MARK);
    expect(html).toContain(LINKS_MARK);
  });

  it("alles wat erin komt, is ontsnapt", () => {
    const { html } = render({ paragraphs: ['<b>"Ilse"</b> & co'], rows: [["<i>", "x"]], footer: [] });
    expect(html).toContain("&lt;b&gt;&quot;Ilse&quot;&lt;/b&gt; &amp; co");
    expect(html).not.toContain("<b>");
    expect(html).not.toContain("<i>");
  });
});

describe("finishMail: de kop en de voet", () => {
  it("het onderwerp als kop, ontsnapt, en de markeringen weg", () => {
    const out = finishMail(mail("Ilse <b>vraagt</b>"), { origin: "https://k.example", settingsUrl: "" });
    expect(out.html).toContain("<h1");
    expect(out.html).toContain("Ilse &lt;b&gt;vraagt&lt;/b&gt;");
    expect(out.html).not.toContain(HEADING_MARK);
    expect(out.html).not.toContain(LINKS_MARK);
  });

  it("de voet: Voorwaarden en Privacyverklaring, de voorkeuren alleen als de mail uit kan", () => {
    const always = finishMail(mail(), { origin: "https://k.example", settingsUrl: "" });
    expect(always.html).toContain(`href="https://k.example${TERMS_PATH}"`);
    expect(always.html).toContain(">Voorwaarden<");
    expect(always.html).toContain(`href="https://k.example${PRIVACY_PATH}"`);
    expect(always.html).toContain(">Privacyverklaring<");
    expect(always.html).not.toContain("Kies welke mails");
    expect(always.text).toContain(`Voorwaarden: https://k.example${TERMS_PATH}`);
    expect(always.html.indexOf("Voorwaarden")).toBeGreaterThan(always.html.indexOf("Kordis legt vast"));

    const optional = finishMail(mail(), { origin: "https://k.example", settingsUrl: `https://k.example${SETTINGS_PATH}` });
    expect(optional.html).toContain("Kies welke mails je krijgt");
    expect(optional.text).toContain(`Kies welke mails je krijgt: https://k.example${SETTINGS_PATH}`);
  });

  it("zonder adres van de site geen links", () => {
    const out = finishMail(mail(), { origin: "", settingsUrl: "" });
    expect(out.html).not.toContain("Voorwaarden");
    expect(out.text).toBe(mail().text);
  });

  it("de adressen zijn gelijk aan het register", () => {
    expect(routes.terms.path).toBe(TERMS_PATH);
    expect(routes.privacy.path).toBe(PRIVACY_PATH);
  });
});
