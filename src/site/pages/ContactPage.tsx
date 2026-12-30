import { ArrowRight, Inbox, LayoutGrid, type LucideIcon, MailCheck, MessageSquareReply, Sparkles } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { faqItemId } from "~/site/blocks/FaqList";
import { eText } from "~/site/blocks/heading";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { faqQuestions } from "~/site/faq";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { sitePageMeta } from "~/site/seo";
import { QuestionForm, type Starter } from "./contact/QuestionForm";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("contact");
}

const starters = [1, 2, 3, 4] as const;
const steps: Array<{ n: 1 | 2 | 3; icon: LucideIcon }> = [
  { n: 1, icon: Inbox },
  { n: 2, icon: MailCheck },
  { n: 3, icon: MessageSquareReply },
];
/** The questions from Veelgestelde vragen that people ask us most: whether Kordis gives certainty, the outcomes, and joining. */
const asked: Array<{ group: string; n: number }> = [
  { group: "about", n: 1 },
  { group: "dossier", n: 1 },
  { group: "planning", n: 1 },
  { group: "join", n: 1 },
];

function Way({ icon: Icon, title, body, link }: { icon: LucideIcon; title: string; body: string; link: ReactNode }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl bg-surface p-6 ring-1 ring-border-subtle ring-inset">
      <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-interactive-subtle text-interactive">
        <Icon size={20} strokeWidth={1.8} />
      </span>
      <div>
        <p className="m-0 text-[16px] leading-6 font-semibold">{title}</p>
        <p className="m-0 mt-1 text-[15px] leading-6 text-text-secondary">{body}</p>
      </div>
      <p className="m-0 mt-auto text-[15px] leading-6 font-medium">{link}</p>
    </li>
  );
}

// A10 Contact in E (O.23). The question comes first: beside the form are questions others ask too, and a
// click puts one in the message, ready to change (after Fiasco and PayPal on Mobbin: the form in a white card,
// help beside it). Under them what happens when you send, so nobody wonders where the question goes. Then
// the answers people look for most, from Veelgestelde vragen, and where else to go. The form keeps its four
// fields (A10 8); the sign-up for the pilot has a page of its own (A10a).
export default function ContactPage() {
  const text = useText();
  const term = text("site.contact.term");
  const pilot = siteMode === "pilot";
  const [starter, setStarter] = useState<Starter | undefined>();
  const questions = faqQuestions(pilot);
  const askedQuestions = asked.flatMap(({ group, n }) => {
    const found = questions.find((g) => g.key === group);
    const question = found?.questions.find((q) => q.n === n);
    return found && question ? [{ key: `${group}.${n}`, questionKey: question.questionKey as TextKey }] : [];
  });

  return (
    <SiteFrame page="contact">
      <Section layout="intro" title={text("site.contact.title")} lead={text("site.contact.lead", { term })}>
        <div
          data-contact-body=""
          className="mt-[clamp(2.75rem,5vw,4.5rem)] grid gap-10 text-left min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] min-[861px]:gap-[clamp(2.5rem,5vw,4.5rem)]"
        >
          <div className="flex flex-col gap-10 min-[861px]:pt-2">
            <div data-contact-start="">
              <h2 className="m-0 text-[19px] leading-7 font-semibold tracking-[-0.01em]">{text("site.contact.start.title")}</h2>
              <p className="m-0 mt-1 text-[15px] leading-6 text-text-secondary">{text("site.contact.start.hint")}</p>
              <ul className="m-0 mt-4 flex list-none flex-col gap-2 p-0">
                {starters.map((n) => {
                  const body = text(`site.contact.start.${n}.text` as TextKey);
                  const on = starter?.text === body;
                  return (
                    <li key={n}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setStarter({ text: body, n: (starter?.n ?? 0) + 1 })}
                        className={cx(
                          "group flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 px-4 py-3 text-left text-[15.5px] leading-6 font-medium transition-colors",
                          on
                            ? "bg-interactive-subtle text-interactive ring-1 ring-interactive/40 ring-inset"
                            : "bg-surface text-text-primary ring-1 ring-border-subtle ring-inset hover:bg-surface-sunken",
                          focusRing,
                        )}
                      >
                        <span className="flex-1">{text(`site.contact.start.${n}.label` as TextKey)}</span>
                        <ArrowRight
                          aria-hidden="true"
                          size={17}
                          strokeWidth={2}
                          className={cx("flex-none transition-transform motion-safe:group-hover:translate-x-0.5", on ? "text-interactive" : "text-text-muted")}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div data-contact-next="">
              <h2 className="m-0 text-[19px] leading-7 font-semibold tracking-[-0.01em]">{text("site.contact.next.title")}</h2>
              <ol className="m-0 mt-4 list-none p-0">
                {steps.map(({ n, icon: Icon }, index) => (
                  <li key={n} className="relative flex gap-4 pb-5 last:pb-0">
                    {index < steps.length - 1 && <span aria-hidden="true" className="absolute top-10 bottom-0 left-[19px] w-px bg-border-subtle" />}
                    <span
                      aria-hidden="true"
                      className="relative grid size-10 flex-none place-items-center rounded-full bg-surface text-interactive ring-1 ring-border-subtle ring-inset"
                    >
                      <Icon size={18} strokeWidth={1.8} />
                    </span>
                    <p className="m-0 pt-2 text-[15.5px] leading-6 text-text-secondary">{text(`site.contact.next.${n}` as TextKey, { term })}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="min-[861px]:sticky min-[861px]:top-8 min-[861px]:self-start">
            <QuestionForm starter={starter} />
          </div>
        </div>
      </Section>

      <Section layout="head" line title={text("site.contact.faq.title")} lead={text("site.contact.faq.lead")}>
        <div className="grid gap-10 min-[861px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] min-[861px]:gap-[clamp(2.5rem,5vw,4.5rem)]">
          <div data-contact-faq="">
            <ul className="m-0 list-none divide-y divide-border-subtle border-y border-border-subtle p-0">
              {askedQuestions.map((question) => (
                <li key={question.key}>
                  <Link
                    to={`${href("faq")}#${faqItemId(question.key)}`}
                    className={cx(
                      "group flex items-center gap-4 py-4 text-[16.5px] leading-6 font-medium text-text-primary no-underline hover:text-interactive",
                      focusRing,
                    )}
                  >
                    <span className="flex-1">{text(question.questionKey)}</span>
                    <ArrowRight
                      aria-hidden="true"
                      size={17}
                      strokeWidth={2}
                      className="flex-none text-text-muted transition-transform motion-safe:group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <p className={cx(eText, "mt-5 text-[15px]")}>
              <Link to={href("faq")}>{text("site.contact.faq.all")}</Link>
            </p>
          </div>
          <div>
            <h3 className="sr-only">{text("site.contact.ways.title")}</h3>
            <ul data-contact-ways="" className="m-0 grid list-none gap-3 p-0">
              {pilot && (
                <Way
                  icon={Sparkles}
                  title={text("site.contact.ways.pilot.title")}
                  body={text("site.contact.ways.pilot.body")}
                  link={<Link to={href("pilot")}>{text("site.contact.ways.pilot.link")}</Link>}
                />
              )}
              <Way
                icon={LayoutGrid}
                title={text("site.contact.ways.look.title")}
                body={text("site.contact.ways.look.body")}
                link={<Link to={href("features")}>{text("site.contact.ways.look.link")}</Link>}
              />
            </ul>
          </div>
        </div>
      </Section>
    </SiteFrame>
  );
}
