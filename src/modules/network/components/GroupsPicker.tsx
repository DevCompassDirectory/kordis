// Groepen (E12 8): in which groups of the company this person stands. The person never sees it. The groups
// stand in the column on the right of E12; Wijzigen there opens this dialog, which says that once more.
import { useState } from "react";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Modal, useToast } from "~/core/ui";
import { type Group, setGroups } from "~/modules/network/network";

export function GroupsDialog({
  open,
  onClose,
  connectionId,
  groups,
  current,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  connectionId: string;
  groups: Group[];
  current: string[];
  onSaved: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [chosen, setChosen] = useState<string[]>(current);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await setGroups(connectionId, current, chosen);
      toast.confirm(text("person.groups.saved"));
      onClose();
      onSaved();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={text("person.groups.edit")}
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>
            {text("common.cancel")}
          </Button>
          <Button variant="primary" loading={busy} onClick={() => void save()}>
            {text("common.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0">{text("network.group.note")}</p>
        <div className="flex flex-col gap-3 text-text-primary">
          {groups.map((g) => (
            <Checkbox
              key={g.id}
              name={`group-${g.id}`}
              checked={chosen.includes(g.id)}
              onChange={(on) =>
                setChosen(
                  on ? [...chosen, g.id] : chosen.filter((id) => id !== g.id),
                )
              }
            >
              {g.name}
            </Checkbox>
          ))}
        </div>
      </div>
    </Modal>
  );
}
