// Een rol (O.48, E11, rol.html in de proef): one page for a role on a project and for a role in Onze rollen, new or
// existing. Left De rol, the certificates and the eleven questions; right Komende projecten and a note. Nothing is
// saved until the button in the bar; then everything goes in one call, and the page goes back where it came from.
import { useState } from "react";
import type { CertificateType } from "~/core/data/certificateTypes";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import type { RoleAnswerInput, RoleCertificate } from "~/core/roles/workRoles";
import { Card } from "~/core/ui";
import type { RoleProject, RoleQuestion } from "~/modules/projects/roles";
import { RoleCertificatesCard } from "./RoleCertificatesCard";
import { answeredCount, changedAnswers, choose, confirmAll, countChanges, nextOpen, type RoleDraft, setNote } from "./roleDraft";
import { RoleNameCard } from "./RoleNameCard";
import { RoleProjects } from "./RoleProjects";
import { RoleQuestionsList } from "./RoleQuestionsList";

/** What saving can come back with; the page says it where it belongs. */
export type RoleSaveError = "name_taken" | "locked" | "failed";

export interface RoleScreenProps {
  page: string;
  isNew: boolean;
  /** On a project: the number per shift. In Onze rollen there is none. */
  onProject: boolean;
  initial: RoleDraft;
  questions: RoleQuestion[];
  types: CertificateType[];
  /** People are invited: the name stays, and the certificates that stood keep no ×. */
  invited: boolean;
  projects: RoleProject[] | null;
  projectsEmpty: string;
  crumb: Array<{ label: string; href?: string }>;
  subtitle: string;
  cancelHref: string;
  /** The grey card under Komende projecten on an existing role: what a change does to what stands already. */
  note: string;
  onSave: (draft: RoleDraft, answers: RoleAnswerInput[]) => Promise<RoleSaveError | null>;
}

export function RoleScreen(props: RoleScreenProps) {
  const { isNew, onProject, initial, questions, invited } = props;
  const text = useText();
  const [draft, setDraft] = useState(initial);
  const [open, setOpen] = useState<string | null>(isNew ? (questions[0]?.id ?? null) : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<RoleSaveError | null>(null);
  const order = questions.map((q) => q.id);
  const fixed: RoleCertificate[] = invited ? initial.certificates : [];

  const named = draft.name.trim() !== "";
  const changes = countChanges(initial, draft, onProject);
  const answered = answeredCount(order, draft);
  const toReview = draft.review.filter((id) => order.includes(id)).length;
  const canSave = named && (isNew || changes > 0) && !busy;

  const save = async () => {
    if (!canSave) return;
    setBusy(true);
    setError(null);
    const outcome = await props.onSave(draft, isNew ? changedAnswers({ ...initial, answers: {} }, draft) : changedAnswers(initial, draft));
    setBusy(false);
    setError(outcome);
  };

  const summary = !named
    ? { strong: text("role.bar.noName") }
    : isNew
      ? {
          strong: text("role.bar.progress", { count: answered }),
          muted: answered < order.length ? text("role.bar.open", { count: order.length - answered }) : text("role.bar.ready"),
        }
      : {
          strong: changes > 0 ? text("common.form.changes", { count: changes }) : text("common.form.unchanged"),
          muted: toReview > 0 ? text("role.bar.review", { count: toReview }) : undefined,
        };

  return (
    <div data-page={props.page}>
      <PageShell
        title={isNew ? draft.name.trim() || text("role.title.new") : initial.name}
        crumb={props.crumb}
        subtitle={props.subtitle}
        primaryAction={null}
        width="wide"
        bar={{
          summary,
          primary: {
            label: isNew ? text("role.save") : changes === 0 ? text("common.save") : text("role.save.count", { count: changes }),
            onClick: () => void save(),
            loading: busy,
            disabled: !canSave,
          },
          secondary: { label: text("common.cancel"), href: props.cancelHref },
        }}
      >
        <div className="grid items-start gap-5 min-[980px]:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-w-0 flex-col gap-5">
            <RoleNameCard
              name={draft.name}
              onName={(name) => setDraft((d) => ({ ...d, name }))}
              headcount={onProject ? { value: draft.headcount, onChange: (headcount) => setDraft((d) => ({ ...d, headcount })) } : undefined}
              nameLocked={invited}
              nameError={error === "name_taken" ? text("role.nameTaken") : error === "locked" ? text("role.lockedNow") : undefined}
            />
            <RoleCertificatesCard
              value={draft.certificates}
              onChange={(certificates) => setDraft((d) => ({ ...d, certificates }))}
              types={props.types}
              fixed={fixed}
              isNew={isNew}
            />
            <RoleQuestionsList
              questions={questions}
              answers={draft.answers}
              review={draft.review}
              open={open}
              onOpen={setOpen}
              onChoose={(id, value) => {
                const next = choose(draft, id, value);
                setDraft(next);
                setOpen(nextOpen(order, next, id));
              }}
              onConfirmAll={() => {
                const next = confirmAll(draft);
                setDraft(next);
                setOpen(order.find((id) => !next.answers[id]) ?? null);
              }}
              onNote={(id, note) => setDraft((d) => setNote(d, id, note))}
            />
            {error === "failed" && <p className="m-0 text-[13px] leading-5 text-danger-fg">{text("common.error.generic")}</p>}
          </div>
          <aside className="flex min-w-0 flex-col gap-5">
            {props.projects && <RoleProjects projects={props.projects} empty={props.projectsEmpty} />}
            {!isNew && (
              <Card>
                <p className="m-0 text-[13px] leading-5 text-text-secondary">{props.note}</p>
              </Card>
            )}
          </aside>
        </div>
      </PageShell>
    </div>
  );
}
