// Linking an own name to a kind that is in the list (T3, FLOWS BH-4 step 3).
import { useState } from "react";
import { type AdminCertificateType, linkCustomName } from "~/core/auth/admin";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { Button, Field, InlineNotice, Modal, Select } from "~/core/ui";

export interface LinkDialogProps {
  name: string;
  types: AdminCertificateType[];
  onClose: () => void;
  onDone: (typeName: string) => void;
}

export function LinkDialog({ name, types, onClose, onDone }: LinkDialogProps) {
  const text = useText();
  const [type, setType] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const choices = types.filter((t) => t.key !== "other");

  async function save() {
    if (!type) return setProblem(text("admin.certificates.link.choose"));
    setBusy(true);
    setProblem(null);
    const answer = await linkCustomName(name, type).catch(() => null);
    setBusy(false);
    if (answer === "ok") onDone(choices.find((t) => t.key === type)?.name ?? type);
    else setProblem(text("common.state.failed.body"));
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("admin.certificates.link.title", { name })}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button loading={busy} onClick={() => void save()}>
            {text("admin.certificates.link.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4" data-form="link">
        <p className="m-0 text-[14px] text-text-secondary">{text("admin.certificates.custom.note")}</p>
        <Field label={text("admin.certificates.link.type")}>
          <Select name="type" value={type} onChange={setType} options={choices.map((t) => ({ value: t.key, label: t.name, group: text(`passport.group.${t.group_key}` as "passport.group.other") }))} />
        </Field>
        {problem && <InlineNotice variant="alert" title={problem} />}
      </div>
    </Modal>
  );
}
