// A new kind for the list (T3, FLOWS BH-4 step 3). Opened from an own name, it links that name too.
import { useState } from "react";
import { addCertificateType } from "~/core/auth/admin";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { Button, Field, InlineNotice, Modal, NumberInput, Select, TextInput } from "~/core/ui";
import { type CertificateGroupKey, certificateGroupKeys } from "./groups";

export interface NewTypeDialogProps {
  /** The own name it comes from: it is filled in and linked. */
  fromName: string | null;
  onClose: () => void;
  onDone: (name: string) => void;
}

export function NewTypeDialog({ fromName, onClose, onDone }: NewTypeDialogProps) {
  const text = useText();
  const [name, setName] = useState(fromName ?? "");
  const [group, setGroup] = useState<CertificateGroupKey>("other");
  const [months, setMonths] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<{ name?: string; months?: string; save?: string }>({});

  async function save() {
    const clean = name.trim();
    const found = {
      name: clean === "" || clean.length > 80 ? text("admin.certificates.add.name.error") : undefined,
      months: months !== null && (!Number.isInteger(months) || months < 1 || months > 240) ? text("admin.certificates.add.months.error") : undefined,
    };
    setProblems(found);
    if (found.name || found.months) return;
    setBusy(true);
    const answer = await addCertificateType({ name: clean, group, months, linkName: fromName }).catch(() => null);
    setBusy(false);
    if (answer === "exists") setProblems({ name: text("admin.certificates.error.exists") });
    else if (answer && answer !== "invalid" && answer !== "not_found") onDone(clean);
    else setProblems({ save: text("common.state.failed.body") });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("admin.certificates.add.title")}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button loading={busy} onClick={() => void save()}>
            {text("admin.certificates.add.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4" data-form="new-type">
        <Field label={text("admin.certificates.add.name")} error={problems.name}>
          <TextInput name="name" value={name} onChange={setName} />
        </Field>
        <Field label={text("admin.certificates.add.group")}>
          <Select name="group" value={group} onChange={setGroup} options={certificateGroupKeys.map((g) => ({ value: g, label: text(`passport.group.${g}`) }))} />
        </Field>
        <Field label={text("admin.certificates.add.months")} hint={problems.months ? undefined : text("admin.certificates.add.months.hint")} error={problems.months} optional>
          <NumberInput name="months" value={months} onChange={setMonths} />
        </Field>
        {fromName && <p className="m-0 text-[14px] text-text-secondary">{text("admin.certificates.add.linkNote", { name: fromName })}</p>}
        {problems.save && <InlineNotice variant="alert" title={problems.save} />}
      </div>
    </Modal>
  );
}
