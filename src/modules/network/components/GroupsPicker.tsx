// Groepen (E12 7): in which groups of the company this person stands. The person never sees it.
import { useState } from "react";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { Button, Card, Checkbox, Modal, useToast } from "~/core/ui";
import { type Group, setGroups } from "~/modules/network/network";

export function GroupsPicker({ connectionId, groups, current, onSaved }: { connectionId: string; groups: Group[]; current: string[]; onSaved: () => void }) {
  const text = useText();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<string[]>(current);
  const [busy, setBusy] = useState(false);
  const names = groups.filter((g) => current.includes(g.id)).map((g) => g.name);

  async function save() {
    setBusy(true);
    try {
      await setGroups(connectionId, current, chosen);
      toast.confirm(text("person.groups.saved"));
      setOpen(false);
      onSaved();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      title={text("person.groups.title")}
      action={
        groups.length > 0 ? (
          <Button
            variant="ghost"
            onClick={() => {
              setChosen(current);
              setOpen(true);
            }}
          >
            {text("person.groups.edit")}
          </Button>
        ) : undefined
      }
    >
      <p data-groups className="m-0 text-[15px]">
        {names.length > 0 ? names.join(", ") : text("person.groups.none")}
      </p>
      <p className="m-0 mt-2 text-[14px] text-text-muted">{text("network.group.note")}</p>
      <Modal open={open} onClose={() => setOpen(false)} title={text("person.groups.edit")}>
        <div className="flex flex-col gap-3">
          {groups.map((g) => (
            <Checkbox
              key={g.id}
              name={`group-${g.id}`}
              checked={chosen.includes(g.id)}
              onChange={(on) => setChosen(on ? [...chosen, g.id] : chosen.filter((id) => id !== g.id))}
            >
              {g.name}
            </Checkbox>
          ))}
          <div className="flex gap-2">
            <Button variant="primary" loading={busy} onClick={() => void save()}>
              {text("common.save")}
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {text("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
