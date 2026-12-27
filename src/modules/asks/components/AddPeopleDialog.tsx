// Mensen erbij vragen (J16 5, U.9): more zzp'ers in a sent inquiry, as in the panel (NetworkList), for the lines of this
// inquiry. Who is already in it does not stand in the list. Each gets his own link and only the shifts you leave on
// (add-ask-recipients). A supplier is asked with a new inquiry.
import "~/core/i18n/ask";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { errorText } from "~/core/data/functionError";
import { useText } from "~/core/i18n/useText";
import { Button, Modal, Skeleton, useToast } from "~/core/ui";
import {
  addAskRecipients,
  type AskForm,
  fetchNetwork,
  networkKey,
  parties,
  type Place,
  type ProjectAsk,
} from "~/modules/asks/asks";
import { NetworkList } from "~/modules/asks/components/NetworkList";

export interface AddPeopleDialogProps {
  ask: ProjectAsk;
  projectId: string;
  roles: Array<{ id: string; name: string }>;
  placeOf: (shiftId: string, roleId: string) => Place | undefined;
  onClose: () => void;
  onDone: () => void;
}

export function AddPeopleDialog({ ask, projectId, roles, placeOf, onClose, onDone }: AddPeopleDialogProps) {
  const text = useText();
  const toast = useToast();
  const lines = ask.items.filter((it) => it.shiftId);
  const places = useMemo(
    () =>
      lines.flatMap((it) => {
        const p = placeOf(it.shiftId as string, it.roleId);
        return p ? [{ ...p, count: it.slotCount }] : [];
      }),
    [lines, placeOf],
  );
  const shiftIds = [...new Set(places.map((p) => p.shiftId))];
  const network = useQuery({ queryKey: networkKey(projectId, shiftIds), queryFn: () => fetchNetwork(projectId, shiftIds) });
  const [form, setForm] = useState<AskForm>({ places: {}, workers: {}, suppliers: {}, message: "", feedbackBy: null });
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const asked = new Set(ask.recipients.map((r) => r.connectionId));
  const workers = (network.data?.workers ?? []).filter((w) => !asked.has(w.connectionId));
  const list = parties({ workers, suppliers: [] });

  const send = async () => {
    const people = Object.entries(form.workers).map(([connectionId, w]) => {
      const worker = workers.find((x) => x.connectionId === connectionId);
      const on = (shiftId: string) =>
        !w.off.includes(shiftId) && !worker?.shifts.find((s) => s.shiftId === shiftId)?.onProject;
      return { connectionId, items: lines.filter((it) => on(it.shiftId as string)).map((it) => it.id) };
    });
    if (people.length === 0) {
      setFailure(text("ask.addPeople.empty"));
      return;
    }
    const empty = people.find((p) => p.items.length === 0);
    if (empty) {
      setFailure(text("ask.send.error.empty", { name: workers.find((w) => w.connectionId === empty.connectionId)?.name ?? "" }));
      return;
    }
    setBusy(true);
    setFailure(null);
    const result = await addAskRecipients(ask.id, people);
    setBusy(false);
    if (!result.ok) {
      const e = errorText(result.error);
      setFailure(text(e.key, e.values));
      return;
    }
    toast.confirm(
      [
        text("ask.addPeople.done", { count: result.data.added }),
        result.data.passed.length > 0 ? text("ask.addPeople.passed", { count: result.data.passed.length }) : null,
      ].filter(Boolean).join(" "),
    );
    onDone();
  };

  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={text("ask.addPeople.title")}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          {failure ? <span role="alert" className="text-[13px] leading-5 text-alert-fg">{failure}</span> : <span />}
          <Button variant="primary" disabled={busy || Object.keys(form.workers).length === 0} onClick={() => void send()}>
            {text("ask.addPeople.send")}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.addPeople.lead")}</p>
        {network.isPending ? (
          <Skeleton shape="card" />
        ) : list.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.addPeople.none")}</p>
        ) : (
          <NetworkList
            parties={list}
            projectId={projectId}
            roles={roles}
            places={places}
            form={form}
            onChange={(next) => setForm((current) => ({ ...current, ...next }))}
            lead
          />
        )}
      </div>
    </Modal>
  );
}
