// Answering an inquiry of a project (U.5, D4 4, F8; in E since O.35, proef sven/uitvraag): who asks, the project and what a yes means, then the shifts per
// day with Ja, Nee or Ja op andere tijden, Je voorwaarden at the first yes, and Antwoord versturen. Through the link
// without the account (D4) he can already pick; his choices stay while he signs in, and the terms and sending
// follow in the app. In the app (F8) a wide screen shows his diary of these days beside the list.
import "~/core/i18n/askAnswer";
import { type ReactNode, useMemo, useState } from "react";
import { Link } from "react-router";
import { formatDay, formatShortDay, weekdayName, dayOfWeek } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import type { TermsValues } from "~/core/patterns/types";
import { href } from "~/core/routing/paths";
import { StickyActionBar } from "~/core/layout";
import { Avatar, Button, Card, InlineNotice } from "~/core/ui";
import {
  type AnswerPayload,
  answeredCount,
  answersToSend,
  canChange,
  choiceFrom,
  hasYes,
  inquiryAgreements,
  type LineError,
  lineError,
  lineState,
  type ShiftChoice,
  shiftDays,
  startsOpen,
  type TermsPick,
  termsLocked,
} from "~/modules/inquiries/askAnswer";
import type { MyInquiry, MyItem } from "~/modules/inquiries/inquiries";
import type { OwnTermsSet } from "~/modules/passport";
import { AnswerShiftLine } from "./AnswerShiftLine";
import { AnswerTerms } from "./AnswerTerms";

export interface AskAnswerProps {
  inquiry: MyInquiry;
  /** What he picked before he signed in (D4 4.2), else null. */
  kept?: Map<string, ShiftChoice> | null;
  /** In the app: his sets in Mijn voorwaarden. Through the link: null, there are no terms yet. */
  ownSets: OwnTermsSet[] | null;
  /** Sends the answers; gives null when they went, else the text of what went wrong. Left out through the link. */
  send?: (answers: AnswerPayload[]) => Promise<string | null>;
  onSaveFirstTerms?: (name: string, terms: TermsValues) => Promise<boolean>;
  /** Through the link: what comes instead of sending (sign in), with his choices to keep. */
  action?: (choices: Map<string, ShiftChoice>) => ReactNode;
}

function firstPick(inquiry: MyInquiry, ownSets: OwnTermsSet[] | null): TermsPick {
  const agreements = inquiryAgreements(inquiry);
  const sent = inquiry.items.map((it) => it.response).find((r) => r && r.answer !== "no" && (r.agreementId || r.proposedTerms));
  if (sent?.agreementId && agreements.some((a) => a.id === sent.agreementId)) return { kind: "agreement", agreementId: sent.agreementId };
  // He chose other terms than the agreement before (ARCHITECTUUR 3.143): they stay picked.
  const first = ownSets?.[0];
  if (sent?.proposedTerms && agreements.length > 0 && first) return { kind: "own", setId: first.id, name: first.name, terms: sent.proposedTerms, edited: true };
  if (agreements.length === 1) return { kind: "agreement", agreementId: agreements[0]!.id };
  if (agreements.length > 1) return { kind: "none" };
  const set = ownSets?.[0];
  if (!set) return { kind: "none" };
  if (sent?.proposedTerms) return { kind: "own", setId: set.id, name: set.name, terms: sent.proposedTerms, edited: true };
  return { kind: "own", setId: set.id, name: set.name, terms: set.terms, edited: false };
}

export function AskAnswer({ inquiry, kept, ownSets, send, onSaveFirstTerms, action }: AskAnswerProps) {
  const text = useText();
  const orgName = inquiry.orgName;
  const [choices, setChoices] = useState<Map<string, ShiftChoice>>(() => {
    const start = new Map(inquiry.items.map((it) => [it.id, choiceFrom(it)] as const));
    for (const [id, c] of kept ?? []) if (start.has(id)) start.set(id, c);
    return start;
  });
  const [editing, setEditing] = useState<Set<string>>(() => new Set(kept ? [...kept.keys()] : []));
  const [pick, setPick] = useState<TermsPick | null>(null);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const terms = pick ?? firstPick(inquiry, ownSets);
  const agreements = useMemo(() => inquiryAgreements(inquiry), [inquiry]);
  const days = shiftDays(inquiry.items);
  const open = inquiry.state === "sent";
  const picking = (it: MyItem) => open && canChange(inquiry, it) && (startsOpen(it) || editing.has(it.id));
  const choiceOf = (it: MyItem) => choices.get(it.id) ?? choiceFrom(it);
  const anyPicking = inquiry.items.some(picking);
  const errors = new Map<string, LineError>();
  for (const it of inquiry.items) {
    const e = picking(it) ? lineError(it, choiceOf(it)) : null;
    if (e) errors.set(it.id, e);
  }
  const payload = answersToSend(inquiry, choices, terms);
  const yesGoes = payload.some((a) => a.answer !== "no");
  const termsProblem = yesGoes && terms.kind === "none" ? (agreements.length > 1 ? "agreement" : "terms") : null;
  const showTerms = Boolean(ownSets) && (hasYes(choices) || inquiry.items.some((it) => lineState(it) === "yes" || lineState(it) === "approved"));

  const approved = inquiry.items.filter((it) => lineState(it) === "approved").length;
  const changedLines = inquiry.items.filter((it) => lineState(it) === "changed");
  const askedAgain = changedLines.filter((it) => it.response?.askedAgain).length;
  const again = changedLines.length - askedAgain;
  const allLapsed = inquiry.items.length > 0 && inquiry.items.every((it) => lineState(it) === "lapsed");
  const decided = inquiry.items.every((it) => ["approved", "notThisTime", "lapsed", "no"].includes(lineState(it)));

  function setChoice(id: string, c: ShiftChoice) {
    setChoices((all) => new Map(all).set(id, c));
    setProblem(null);
  }

  function setAll(value: "yes" | "no") {
    setChoices((all) => {
      const next = new Map(all);
      for (const it of inquiry.items) if (picking(it)) next.set(it.id, { ...choiceOf(it), choice: value });
      return next;
    });
    setProblem(text(value === "yes" ? "askAnswer.all.yes.done" : "askAnswer.all.no.done"));
  }

  async function submit() {
    setTried(true);
    if (!send) return;
    if (errors.size > 0 || termsProblem) return setProblem(null);
    if (payload.length === 0) return setProblem(text("askAnswer.error.none"));
    setBusy(true);
    const result = await send(payload);
    setBusy(false);
    if (result) setProblem(result);
    else {
      setEditing(new Set());
      setTried(false);
      setProblem(null);
    }
  }

  const project = inquiry.items[0];
  const country = project && project.countryCode !== "NL" ? text(`common.country.${project.countryCode.toLowerCase()}` as TextKey) : null;
  const holdDays = inquiry.holdDays;

  return (
    <div data-ask-answer="" className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {!send && <title>{text("link.meta.title", { page: text("askAnswer.title", { orgName }) })}</title>}
        <header data-ask-head="" className="flex items-start gap-3.5">
          <Avatar name={orgName} size="lg" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">{text("askAnswer.title", { orgName })}</h1>
            {project && (
              <p className="m-0 text-[15px] leading-6 text-text-secondary">
                {country
                  ? text("askAnswer.project.country", { projectName: project.projectName, city: project.place ?? "", country })
                  : project.place
                    ? text("askAnswer.project", { projectName: project.projectName, city: project.place })
                    : project.projectName}
              </p>
            )}
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.feedback", { orgName, date: formatDay(inquiry.feedbackBy) })}</p>
          </div>
        </header>

        {inquiry.message && (
          <Card>
            <div className="flex flex-col gap-1">
              <p className="m-0 text-[13px] leading-5 font-medium text-text-secondary">{text("askAnswer.message", { orgName })}</p>
              <p className="m-0 text-[15px] leading-6 whitespace-pre-line">{inquiry.message}</p>
              {inquiry.senderName && (
                <p data-ask-from="" className="m-0 mt-1 text-[14px] leading-[21px] text-text-secondary">
                  {text("askAnswer.message.from", { name: inquiry.senderName, orgName })}
                </p>
              )}
            </div>
          </Card>
        )}

        {inquiry.state !== "sent" ? (
          <InlineNotice title={text("askAnswer.closed", { orgName })} />
        ) : allLapsed ? (
          <InlineNotice title={text("askAnswer.lapsedAll", { orgName })} />
        ) : decided ? (
          <InlineNotice title={text("askAnswer.done")} />
        ) : (
          <div data-means="" className="flex flex-col gap-1 rounded-lg bg-surface-sunken p-4">
            <p className="m-0 text-[14px] leading-[21px]">{text("askAnswer.means", { orgName })}</p>
            {holdDays > 0 && (
              <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
                {text("askAnswer.means.hold", { count: holdDays, orgName })}{" "}
                {send && (
                  <Link to={href("availability")} className="font-medium text-interactive hover:underline">
                    {text("askAnswer.means.holdLink")}
                  </Link>
                )}
              </p>
            )}
          </div>
        )}
        {approved > 0 && <InlineNotice title={text("askAnswer.approved", { count: approved, orgName })} />}
        {again > 0 && <InlineNotice variant="alert" title={text("askAnswer.again", { count: again, orgName })} />}
        {askedAgain > 0 && <InlineNotice variant="alert" title={text("askAnswer.askedAgain", { count: askedAgain, orgName })} />}

        <section data-ask-shifts="">
          <Card
            title={text("askAnswer.shifts")}
            action={
              anyPicking ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setAll("yes")}>
                    {text("askAnswer.all.yes")}
                  </Button>
                  <Button size="sm" onClick={() => setAll("no")}>
                    {text("askAnswer.all.no")}
                  </Button>
                </div>
              ) : undefined
            }
          >
            <div className="flex flex-col gap-6">
              {days.map((group) => (
                <section key={group.day} aria-labelledby={`day-${group.day}`} className="flex flex-col gap-1">
                  <h3 id={`day-${group.day}`} className="m-0 text-[15px] leading-6 font-semibold capitalize">
                    {text("askAnswer.day", { weekday: weekdayName(dayOfWeek(group.day)), date: formatDay(group.day) })}
                  </h3>
                  <ul className="m-0 flex list-none flex-col p-0">
                    {group.items.map((it) => (
                      <AnswerShiftLine
                        key={it.id}
                        item={it}
                        choice={choiceOf(it)}
                        onChoice={(c) => setChoice(it.id, c)}
                        picking={picking(it)}
                        canEdit={open && canChange(inquiry, it)}
                        onEdit={() => setEditing((all) => new Set(all).add(it.id))}
                        orgName={orgName}
                        error={tried ? (errors.get(it.id) ?? null) : null}
                        jobHref={send && it.response?.bookingId ? href("job", { id: it.response.bookingId }) : undefined}
                      />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </Card>
        </section>

        {showTerms && ownSets && onSaveFirstTerms && (
          <AnswerTerms
            orgName={orgName}
            agreements={agreements}
            ownSets={ownSets}
            pick={terms}
            onPick={setPick}
            locked={termsLocked(inquiry)}
            onSaveFirst={onSaveFirstTerms}
            error={tried ? termsProblem : null}
          />
        )}

        {anyPicking && (
          <>
            <div data-answer-submit="" className="flex flex-col gap-2">
              {problem && (
                <p role="status" className="m-0 text-[14px] leading-[21px] text-text-secondary">
                  {problem}
                </p>
              )}
              <p className="m-0 text-[13px] leading-5 text-text-secondary">
                {send ? `${text("askAnswer.submit.means", { orgName })} ${text("askAnswer.dossier")}` : text("askAnswer.signInWhy")}
              </p>
            </div>
            {/* A child of the whole column, so on a phone it stays in view over the shifts (D4 3.6). */}
            <StickyActionBar
              wide="static"
              summary={{
                strong: text("askAnswer.count", { answered: answeredCount(inquiry, choices), total: inquiry.items.length }),
                muted: answeredCount(inquiry, choices) < inquiry.items.length ? text("askAnswer.partly.short") : undefined,
                mutedWideOnly: true,
              }}
            >
              {send ? (
                <Button variant="primary" loading={busy} onClick={() => void submit()}>
                  {text("askAnswer.submit")}
                </Button>
              ) : (
                action?.(choices)
              )}
            </StickyActionBar>
          </>
        )}
      </div>

      {send && inquiry.items.some((it) => it.agenda) && <DiaryAside items={inquiry.items} />}
    </div>
  );
}

/** Je agenda in deze dagen (F8 2): per day what already stands, beside the list on a wide screen. Only he sees it. */
function DiaryAside({ items }: { items: MyItem[] }) {
  const text = useText();
  const days = shiftDays(items);
  return (
    <aside data-diary="" className="hidden w-[280px] flex-none lg:sticky lg:top-6 lg:block">
      <Card>
        <div className="flex flex-col gap-3">
          <h2 className="m-0 text-[15px] leading-6 font-semibold">{text("askAnswer.agenda.calendar")}</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {days.map((group) => {
              const busy = group.items.flatMap((it) =>
                it.agenda
                  ? [
                      ...it.agenda.jobs.map((org) => text("askAnswer.agenda.job", { orgName: org })),
                      ...(it.agenda.block ? [text("askAnswer.agenda.block")] : []),
                      ...it.agenda.holds.map((org) => text("askAnswer.agenda.hold", { orgName: org })),
                      ...(it.agenda.own ? [text("askAnswer.agenda.own", { calendar: it.agenda.own })] : []),
                    ]
                  : [],
              );
              return (
                <li key={group.day} className="flex flex-col gap-0.5">
                  <span className="text-[14px] leading-[21px] font-medium">{formatShortDay(group.day)}</span>
                  {[...new Set(busy)].length > 0 ? (
                    [...new Set(busy)].map((what) => (
                      <span key={what} className="text-[13px] leading-5 text-text-secondary">
                        {what}
                      </span>
                    ))
                  ) : (
                    <span className="text-[13px] leading-5 text-text-secondary">{text("askAnswer.agenda.free")}</span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="m-0 text-[13px] leading-5 text-text-muted">{text("askAnswer.agenda.note")}</p>
        </div>
      </Card>
    </aside>
  );
}
