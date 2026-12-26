// Eis toevoegen (E11 9.1): after inviting, a requirement can still be added. Everyone in the role hears about
// it; a locked dossier keeps the requirements of then. Changing or removing one is not possible.
import { useState } from "react";
import "~/core/i18n/passport";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import type { CertificatePickerType } from "~/core/patterns";
import type { RoleCertificate } from "~/core/roles/workRoles";
import {
  Button,
  Field,
  InlineNotice,
  Modal,
  Select,
  TextInput,
  useToast,
} from "~/core/ui";
import { addRequirement } from "~/modules/projects/roles";

interface Props {
  open: boolean;
  onClose: () => void;
  roleId: string;
  types: CertificatePickerType[];
  current: RoleCertificate[];
  onAdded: () => Promise<void>;
}

export function AddRequirementDialog({
  open,
  onClose,
  roleId,
  types,
  current,
  onAdded,
}: Props) {
  const text = useText();
  const toast = useToast();
  const [type, setType] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const options = types
    .filter(
      (t) => t.key === "other" || !current.some((c) => c.typeKey === t.key),
    )
    .map((t) => ({
      value: t.key as string | null,
      label: t.key === "other" ? text("role.certificates.other") : t.name,
      group: text(`passport.group.${t.group}`),
    }));
  const ready = type !== null && (type !== "other" || name.trim() !== "");

  const close = () => {
    setType(null);
    setName("");
    setProblem(null);
    onClose();
  };

  async function add() {
    if (!ready) return;
    setBusy(true);
    setProblem(null);
    try {
      const result = await addRequirement(roleId, {
        typeKey: type!,
        customName: type === "other" ? name.trim() : null,
      });
      if (result.outcome === "exists")
        return setProblem(text("role.addRequirement.exists"));
      if (result.outcome !== "ok")
        return setProblem(text("common.error.generic"));
      await onAdded();
      toast.confirm(
        text("role.addRequirement.done", { count: result.notified }),
      );
      close();
    } catch {
      setProblem(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={text("role.addRequirement.title")}
      footer={
        <>
          <Button onClick={close}>{text("common.cancel")}</Button>
          <Button
            variant="primary"
            onClick={() => void add()}
            loading={busy}
            disabled={!ready}
          >
            {text("role.addRequirement")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("role.addRequirement.body")}
        </p>
        <Field label={text("role.certificates")}>
          <Select
            name="requirement"
            value={type}
            onChange={setType}
            options={options}
          />
        </Field>
        {type === "other" && (
          <Field label={text("role.certificates.otherName")}>
            <TextInput
              name="requirement-name"
              autoComplete="off"
              value={name}
              onChange={setName}
            />
          </Field>
        )}
        {problem && (
          <div role="alert">
            <InlineNotice variant="alert" title={problem} />
          </div>
        )}
      </div>
    </Modal>
  );
}
