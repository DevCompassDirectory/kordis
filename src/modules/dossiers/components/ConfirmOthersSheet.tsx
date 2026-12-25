import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Modal, useToast } from "~/core/ui";
import {
  type Completion,
  confirmRoleAnswersForRole,
  forRoleSummary,
  type OtherPerson,
  type OtherRole,
} from "~/modules/dossiers/completion";
import { allTermsFactLines } from "~/modules/dossiers/components/CompletionFacts";

export interface ConfirmOthersSheetProps {
  completion: Completion;
  role: OtherRole;
  open: boolean;
  onClose: () => void;
  /** After the call, done or not: the page reads again. */
  onDone: () => void;
}

const reasonKey = {
  multi_role: "complete.others.multiRole",
  role_open: "complete.others.proposal",
  not_accepted: "complete.others.notAccepted",
  locked: "complete.others.locked",
} as const;

/**
 * Ook voor de andere van een rol (E9 3, P.11a, ARCHITECTUUR 3.105). A panel on Modal, as the panels of Inhuur:
 * per person the name, the facts of his agreement and a box, ticked. Grouped by the same agreement as the person
 * on the screen, another agreement (7, 8 and 9 stay open there) and who cannot be included, with why. One call
 * confirms for all of them, each in his own dossier, under the name of who confirms.
 */
export function ConfirmOthersSheet({ completion, role, open, onClose, onDone }: ConfirmOthersSheetProps) {
  const text = useText();
  const toast = useToast();
  const name = completion.personName;
  const included = role.people.filter((p) => p.reason === null);
  const same = included.filter((p) => p.sameFacts);
  const other = included.filter((p) => !p.sameFacts);
  const excluded = role.people.filter((p) => p.reason !== null);
  const [chosen, setChosen] = useState<Set<string>>(() => new Set(included.map((p) => p.bookingId)));
  const [busy, setBusy] = useState(false);

  const toggle = (id: string, on: boolean) =>
    setChosen((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  async function confirm() {
    setBusy(true);
    const rows = await confirmRoleAnswersForRole(role, [...chosen], completion.termsFingerprint);
    setBusy(false);
    if (!rows) {
      toast.problem(text("common.state.failed.title"));
      return;
    }
    const summary = forRoleSummary(rows);
    if (summary.done > 0) toast.confirm(text("complete.others.done", { count: summary.done }));
    if (summary.withoutTerms > 0) toast.confirm(text("complete.others.withoutTerms", { count: summary.withoutTerms }));
    if (summary.stale > 0) toast.problem(text("complete.others.stale", { count: summary.stale }));
    else if (summary.done === 0) toast.problem(text("common.state.failed.title"));
    onDone();
    onClose();
  }

  const person = (p: OtherPerson, selectable: boolean) => {
    const facts = allTermsFactLines(text, p.facts);
    const body = (
      <span className="flex flex-col">
        <span className="font-medium text-text-primary">{p.personName}</span>
        {facts.map((line) => (
          <span key={line} className="text-[13px] leading-5 text-text-secondary">{line}</span>
        ))}
        {selectable && !p.sameFacts && <span className="text-[13px] leading-5 text-text-muted">{text("complete.others.factsDiffer", { name: p.personName })}</span>}
        {p.reason && <span className="text-[13px] leading-5 text-text-muted">{text(reasonKey[p.reason], { name: p.personName })}</span>}
      </span>
    );
    return (
      <li key={p.bookingId} data-other={p.bookingId} className="py-2">
        {selectable ? (
          <Checkbox name={`other-${p.bookingId}`} checked={chosen.has(p.bookingId)} onChange={(on) => toggle(p.bookingId, on)}>
            {body}
          </Checkbox>
        ) : (
          body
        )}
      </li>
    );
  };

  const group = (title: string, people: OtherPerson[], selectable: boolean, kind: string) =>
    people.length > 0 && (
      <section data-group={kind} className="flex flex-col gap-1">
        <h3 className="m-0 text-[15px] leading-[22px] font-medium text-text-primary">{title}</h3>
        <ul className="m-0 list-none p-0">{people.map((p) => person(p, selectable))}</ul>
      </section>
    );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={text("complete.others.title", { role: role.roleName })}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button loading={busy} disabled={chosen.size === 0} onClick={() => void confirm()}>
            {text("complete.others.confirm", { count: chosen.size })}
          </Button>
        </>
      }
    >
      <div data-confirm-others="" className="flex flex-col gap-4">
        <p className="m-0">{text("complete.others.note")}</p>
        {group(text("complete.others.group.same", { name }), same, true, "same")}
        {group(text("complete.others.group.other", { name }), other, true, "other")}
        {group(text("complete.others.group.excluded"), excluded, false, "excluded")}
      </div>
    </Modal>
  );
}
