// One project of an inquiry per shift at the zzp'er (D4 10): folded, with in words how many lines it has and how
// many he answered. Open it shows the lines per day, Kan ik alles and Kan ik niets, and once for the whole
// project the agreement, a proposal for other terms and one remark. The database takes one agreement per project.
import { dayOfWeek, formatDay, weekdayName } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import {
  TermsForm,
  TermsSummary,
  checkTerms,
  emptyTerms,
} from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  AccordionCount,
  AccordionItem,
  Button,
  Disclosure,
  Field,
  InlineNotice,
  Select,
  Textarea,
} from "~/core/ui";
import { ShiftAnswerLine } from "~/modules/inquiries/components/ShiftAnswerLine";
import {
  type Agreement,
  type MyItem,
  type ProjectGroup,
  type ProjectReply,
  type Reply,
  type ReplyError,
  projectCount,
} from "~/modules/inquiries/inquiries";

const errorKey: Record<ReplyError, TextKey> = {
  days: "answer.error.days",
  agreement: "answer.error.agreement",
  terms: "answer.error.terms",
};

export function ProjectAnswerGroup({
  group,
  replies,
  project,
  agreements,
  assigned,
  editableLine,
  sameTime,
  orgName,
  defaultOpen,
  done,
  error,
  tried,
  onAnswer,
  onAll,
  onProject,
}: {
  group: ProjectGroup<MyItem>;
  replies: Reply[];
  project: ProjectReply;
  /** The agreements that hold on every line of this project. */
  agreements: Agreement[];
  /** On how many lines he was assigned, and the job they are on (answer.assigned.shifts). */
  assigned: { count: number; bookingId: string | null };
  editableLine: (item: MyItem) => boolean;
  sameTime: Set<string>;
  orgName: string;
  defaultOpen: boolean;
  /** Right after Kan ik alles or Kan ik niets: the sentence that says so. */
  done: "yes" | "no" | null;
  error: ReplyError | undefined;
  tried: boolean;
  onAnswer: (itemId: string, answer: "yes" | "no") => void;
  onAll: (answer: "yes" | "no") => void;
  onProject: (project: ProjectReply) => void;
}) {
  const text = useText();
  const first = group.items[0]!;
  const where = [
    first.place,
    first.countryCode !== "NL"
      ? text(`common.country.${first.countryCode.toLowerCase()}` as TextKey)
      : null,
  ]
    .filter(Boolean)
    .join(", ");
  const count = projectCount(group.items, replies);
  const replyOf = (id: string) => replies.find((r) => r.itemId === id)!;
  const editable = group.items.some(editableLine);
  const yes = group.items.some(
    (it) => editableLine(it) && replyOf(it.id).answer === "yes",
  );
  const agreement = project.terms
    ? undefined
    : (agreements.find((a) => a.id === project.agreementId) ??
      (agreements.length === 1 ? agreements[0] : undefined));
  const given =
    group.items.map((it) => it.response).find((r) => r && r.answer !== "no") ??
    null;
  const set = (patch: Partial<ProjectReply>) =>
    onProject({ ...project, ...patch });

  return (
    <AccordionItem
      title={group.projectName}
      meta={where || undefined}
      aside={
        <AccordionCount>
          {text(`answer.project.${count.kind}`, {
            count: count.count,
            answered: count.answered,
          })}
        </AccordionCount>
      }
      defaultOpen={defaultOpen}
    >
      <div data-project={group.projectId} className="flex flex-col gap-4">
        {assigned.count > 0 && (
          <div className="flex flex-col items-start gap-2">
            <InlineNotice
              title={text("answer.assigned.shifts", { count: assigned.count })}
            />
            {assigned.bookingId && (
              <Button href={href("job", { id: assigned.bookingId })}>
                {text("answer.toJob")}
              </Button>
            )}
          </div>
        )}

        {group.days.map((day) => (
          <section key={day.day} className="flex flex-col">
            <h3 className="m-0 text-[13px] leading-5 font-medium text-text-secondary">
              {text("answer.day", {
                weekday: weekdayName(dayOfWeek(day.day)),
                date: formatDay(day.day),
              })}
            </h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {day.items.map((item) => (
                <ShiftAnswerLine
                  key={item.id}
                  item={item}
                  reply={replyOf(item.id)}
                  onAnswer={(answer) => onAnswer(item.id, answer)}
                  editable={editableLine(item)}
                  sameTime={sameTime.has(item.id)}
                  orgName={orgName}
                />
              ))}
            </ul>
          </section>
        ))}

        {editable && (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => onAll("yes")}>
                {text("answer.all.yes")}
              </Button>
              <Button onClick={() => onAll("no")}>
                {text("answer.all.no")}
              </Button>
            </div>
            {done && (
              <div role="status">
                <InlineNotice
                  title={text(
                    done === "yes"
                      ? "answer.all.yes.done"
                      : "answer.all.no.done",
                    { projectName: group.projectName },
                  )}
                />
              </div>
            )}
          </div>
        )}

        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
          {agreement
            ? text("answer.line.terms", { name: agreement.name })
            : project.terms || agreements.length > 1
              ? ""
              : text("answer.line.noTerms")}
        </p>

        {editable ? (
          <div className="flex flex-col gap-3">
            {yes && agreements.length > 1 && !project.terms && (
              <Field label={text("answer.line.chooseTerms")}>
                <Select
                  name={`${group.projectId}-agreement`}
                  value={project.agreementId}
                  onChange={(agreementId) => set({ agreementId })}
                  options={agreements.map((a) => ({
                    value: a.id,
                    label: a.name,
                  }))}
                />
              </Field>
            )}
            {error && (
              <p
                role="alert"
                className="m-0 text-[13px] leading-5 text-alert-fg"
              >
                {text(errorKey[error])}
              </p>
            )}
            <Field
              label={text("answer.remark")}
              hint={text("answer.otherTimes")}
              optional
            >
              <Textarea
                name={`${group.projectId}-note`}
                value={project.note}
                onChange={(note) => set({ note })}
                rows={2}
              />
            </Field>
            {yes &&
              (project.terms ? (
                <div className="flex flex-col gap-3 rounded-md border border-border-subtle px-4 py-3">
                  <TermsForm
                    value={project.terms}
                    onChange={(terms) => set({ terms })}
                    context="job"
                    errors={
                      tried ? checkTerms(project.terms, "job") : undefined
                    }
                  />
                  <Field label={text("answer.termsNote")} optional>
                    <Textarea
                      name={`${group.projectId}-terms-note`}
                      value={project.termsNote}
                      onChange={(termsNote) => set({ termsNote })}
                      rows={2}
                    />
                  </Field>
                  <div>
                    <Button
                      variant="ghost"
                      onClick={() => set({ terms: null, termsNote: "" })}
                    >
                      {text("answer.removeTerms")}
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => set({ terms: emptyTerms() })}
                  >
                    {agreements.length > 0
                      ? text("answer.otherTerms")
                      : text("answer.sendTerms")}
                  </Button>
                </div>
              ))}
          </div>
        ) : (
          <>
            {project.note && (
              <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
                {project.note}
              </p>
            )}
            {given?.proposedTerms && (
              <Disclosure summary={text("answer.otherTerms")}>
                <TermsSummary
                  terms={given.proposedTerms}
                  origin={{ kind: "job" }}
                  heading={false}
                />
              </Disclosure>
            )}
          </>
        )}
      </div>
    </AccordionItem>
  );
}
