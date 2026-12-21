// A role of the company, new or changed (H8 4): name and requirements. A change holds for projects the role
// comes on later; projects it is already on keep theirs.
import { useState } from "react";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { CertificatePicker, type CertificatePickerType } from "~/core/patterns";
import { type RoleCertificate, saveWorkRole, type WorkRole } from "~/core/roles/workRoles";
import { Button, Field, InlineNotice, Modal, TextInput, useToast } from "~/core/ui";

interface Props {
  orgId: string;
  role: WorkRole | null;
  types: CertificatePickerType[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function WorkRoleDialog({ orgId, role, types, onClose, onSaved }: Props) {
  const text = useText();
  const toast = useToast();
  const [name, setName] = useState(role?.name ?? "");
  const [certificates, setCertificates] = useState<RoleCertificate[]>(role?.certificates ?? []);
  const [error, setError] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (name.trim() === "") return setError(text("common.field.required"));
    setError(null);
    setProblem(null);
    setBusy(true);
    try {
      const outcome = await saveWorkRole(orgId, role?.id ?? null, name.trim(), certificates);
      if (outcome === "name_taken") return setProblem(text("role.nameTaken"));
      if (outcome !== "ok") return setProblem(text("common.error.generic"));
      await onSaved();
      toast.confirm(text("ownRoles.saved"));
      onClose();
    } catch {
      setProblem(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text(role ? "ownRoles.edit" : "ownRoles.add")}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" onClick={() => void save()} loading={busy}>
            {text("common.save")}
          </Button>
        </>
      }
    >
      <div data-form="work-role" className="flex flex-col gap-5">
        {role && role.usedOn > 0 && <InlineNotice variant="neutral" title={text("ownRoles.edit.note", { count: role.usedOn })} />}
        <Field label={text("role.name")} hint={text("role.name.hint")} error={error ?? undefined}>
          <TextInput name="name" autoComplete="off" value={name} onChange={setName} />
        </Field>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 p-0 text-[14px] leading-5 font-medium">{text("role.certificates")}</legend>
          <p className="m-0 mb-2 text-[13px] leading-5 text-text-secondary">{text("role.certificates.hint")}</p>
          <CertificatePicker name="certificates" types={types} value={certificates} onChange={setCertificates} />
        </fieldset>
        {problem && (
          <div role="alert">
            <InlineNotice variant="alert" title={problem} />
          </div>
        )}
      </div>
    </Modal>
  );
}
