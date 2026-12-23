// The mail with our answer to a report about a rule or a source (T2, TEKSTEN-MAILS 8a, ARCHITECTUUR 3.75).
// The answer is our own text from the admin, below the sentence that says what it is about.
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

export function reportAnsweredMail(to: string, subject: string, answer: string): Mail {
  const values = { subject };
  const answerParagraphs = answer
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  const { text, html } = render({
    paragraphs: [mailText("report.answered", "body", values), ...answerParagraphs],
    footer: footer(),
  });
  return { kind: "report.answered", to, subject: mailText("report.answered", "subject", values), text, html };
}
