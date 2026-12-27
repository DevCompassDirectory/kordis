import { useId, useState } from "react";
import { z } from "zod";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, ChoiceGroup, Field, InlineNotice, Modal, TextInput } from "~/core/ui";
import { ShiftLine, type ShiftLineProps } from "./ShiftLine";

export interface SignOffDialogProps {
  open: boolean;
  onClose: () => void;
  /** Only shifts that have not begun. One shift: no choice, the title names it. */
  shifts: Array<{ id: string; line: ShiftLineProps }>;
  /** Through a crew supplier: the supplier chooses who takes over (job.signOff.crew). */
  body?: string;
  /** A zzp'er on his own job may propose who takes his place (ARCHITECTUUR 3.139). */
  canPropose?: boolean;
  /**
   * Throws or returns false when it did not go. With a proposal the database may refuse it: himself (self), or
   * someone already on those shifts (taken). The window then stays open with the text.
   */
  onConfirm: (ids: string[], proposal?: Proposal) => Promise<boolean | SignOffRefusal>;
}

export interface Proposal {
  name: string;
  email: string;
}

export type SignOffRefusal = "self" | "taken";

const proposalSchema = z.object({ name: z.string().trim().min(1).max(200), email: z.string().trim().toLowerCase().email().max(320) });

/**
 * Afmelden, for one or more shifts (COMPONENTS 4.17). There is no field for a reason: Kordis keeps nothing about
 * health (ARCHITECTUUR 3.90). With canPropose a second part: Niemand or Iemand voordragen, with a name and an
 * address and nothing else (3.139).
 */
export function SignOffDialog({
  open,
  onClose,
  shifts,
  body,
  canPropose = false,
  onConfirm,
}: SignOffDialogProps) {
  const text = useText();
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"choose" | "failed" | SignOffRefusal | null>(null);
  const [propose, setPropose] = useState<"none" | "someone">("none");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<{ name?: boolean; email?: boolean }>({});
  const questionId = useId();
  const one = shifts.length === 1 ? shifts[0] : null;

  function reset() {
    setChosen([]);
    setPropose("none");
    setName("");
    setEmail("");
    setFieldError({});
    setError(null);
  }

  function close() {
    reset();
    onClose();
  }

  async function confirm() {
    const ids = one ? [one.id] : chosen;
    if (ids.length === 0) return setError("choose");
    let proposal: Proposal | undefined;
    if (canPropose && propose === "someone") {
      const parsed = proposalSchema.safeParse({ name, email });
      if (!parsed.success) {
        const fields = new Set(parsed.error.issues.map((i) => i.path[0]));
        return setFieldError({ name: fields.has("name"), email: fields.has("email") });
      }
      proposal = parsed.data;
    }
    setFieldError({});
    setBusy(true);
    setError(null);
    const done = await onConfirm(ids, proposal).catch(() => false as const);
    setBusy(false);
    if (done === "self" || done === "taken") return setError(done);
    if (!done) return setError("failed");
    close();
  }

  const errorKey =
    error === "choose"
      ? "shift.signOff.choose.error"
      : error === "self"
        ? "shift.signOff.propose.self"
        : error === "taken"
          ? "shift.signOff.propose.taken"
          : "common.error.generic";

  return (
    <Modal
      open={open}
      onClose={close}
      anchor={canPropose ? "top" : "middle"}
      title={
        one
          ? text("shift.signOff.title", { shift: one.line.name ?? "" })
          : text("shift.signOff.many.title")
      }
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            {text("common.cancel")}
          </Button>
          <Button
            variant="danger"
            loading={busy}
            onClick={() => void confirm()}
          >
            {text("shift.signOff.confirm")}
          </Button>
        </>
      }
    >
      <div data-sign-off className="flex flex-col gap-4">
        <p className="m-0 text-[15px] leading-6">
          {body ?? text("shift.signOff.body")}
        </p>
        {one ? (
          <ShiftLine {...one.line} />
        ) : (
          <>
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
              {text("shift.signOff.choose")}
            </p>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {shifts.map((s) => (
                <li key={s.id}>
                  <Checkbox
                    name={`sign-off-${s.id}`}
                    checked={chosen.includes(s.id)}
                    onChange={(value) =>
                      setChosen((list) =>
                        value
                          ? [...list, s.id]
                          : list.filter((id) => id !== s.id),
                      )
                    }
                  >
                    <ShiftLine {...s.line} />
                  </Checkbox>
                </li>
              ))}
            </ul>
          </>
        )}
        {canPropose && (
          <div data-sign-off-propose className="flex flex-col gap-3 border-t border-border-subtle pt-4">
            <p id={questionId} className="m-0 text-[15px] leading-6 font-medium">
              {text("shift.signOff.propose.question")}
            </p>
            <ChoiceGroup
              name="sign-off-propose"
              labelledBy={questionId}
              layout="row"
              value={propose}
              onChange={(value) => {
                setPropose(value === "someone" ? "someone" : "none");
                setError(null);
              }}
              options={[
                { value: "none", label: text("shift.signOff.propose.none") },
                { value: "someone", label: text("shift.signOff.propose.someone") },
              ]}
            />
            {propose === "someone" && (
              <div data-sign-off-proposal className="flex flex-col gap-4">
                <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
                  {text("shift.signOff.propose.body")}
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label={text("shift.signOff.propose.name")}
                    error={fieldError.name ? text("shift.signOff.propose.name.error") : undefined}
                  >
                    <TextInput name="proposal-name" autoComplete="off" value={name} onChange={setName} />
                  </Field>
                  <Field
                    label={text("shift.signOff.propose.email")}
                    error={fieldError.email ? text("shift.signOff.propose.email.error") : undefined}
                  >
                    <TextInput name="proposal-email" type="email" autoComplete="off" value={email} onChange={setEmail} />
                  </Field>
                </div>
              </div>
            )}
          </div>
        )}
        {error && (
          <div role="alert">
            <InlineNotice variant="alert" title={text(errorKey)} />
          </div>
        )}
      </div>
    </Modal>
  );
}
