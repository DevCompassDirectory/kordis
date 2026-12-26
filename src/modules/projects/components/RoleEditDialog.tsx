// Wijzigen on the card De rol (E11 3): the form of deel 1 in a dialog. Once someone is invited it asks only
// the number of people (E11 5).
import type { CertificatePickerType } from "~/core/patterns";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { Modal } from "~/core/ui";
import { RoleForm } from "~/modules/projects/components/RoleForm";
import type { RoleDetail, RoleValues } from "~/modules/projects/roles";

interface Props {
  open: boolean;
  onClose: () => void;
  role: RoleDetail;
  project: { startsOn: string; endsOn: string };
  types: CertificatePickerType[];
  /** Saves; returns an error line to show, or nothing when it is done (the dialog then closes). */
  onSave: (values: RoleValues) => Promise<string | null>;
}

export function RoleEditDialog({
  open,
  onClose,
  role,
  project,
  types,
  onSave,
}: Props) {
  const text = useText();
  return (
    <Modal open={open} onClose={onClose} title={text("role.edit.title")}>
      {open && (
        <RoleForm
          initial={{
            name: role.name,
            headcount: role.headcount,
            startsOn: role.startsOn,
            endsOn: role.endsOn,
            countryCode: role.countryCode,
            certificates: role.certificates,
          }}
          project={project}
          types={types}
          locked={role.hasInvites}
          submitLabel={text("role.save")}
          onCancel={onClose}
          onSubmit={async (values) => {
            const problem = await onSave(values);
            if (!problem) onClose();
            return problem;
          }}
        />
      )}
    </Modal>
  );
}
