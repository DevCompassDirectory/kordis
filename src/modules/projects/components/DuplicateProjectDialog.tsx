// Dupliceren from Meer on the project (O.45), in the shape of the proef: a name and a first day, the days shift along
// by the same number of days. The roles, the shifts and the projectleider always go along, the documents and the
// people asked before only when ticked. The new project stands in Optie; nobody is sent anything (0129).
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { HelpTip } from "~/core/content/HelpTip";
import { addDays, shortPeriod } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Checkbox, DateInput, Field, InlineNotice, Modal, TextInput, useToast } from "~/core/ui";
import { duplicateProject, type Project, projectValues } from "~/modules/projects/projects";

const dayMs = 86_400_000;
const length = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / dayMs);

export function DuplicateProjectDialog({ open, onClose, project, assigns }: { open: boolean; onClose: () => void; project: Project; assigns: boolean }) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [name, setName] = useState(project.name);
  // A year on, as an event most often comes back.
  const [start, setStart] = useState(addDays(project.startsOn, 364));
  const [documents, setDocuments] = useState(true);
  const [people, setPeople] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const end = start ? addDays(start, length(project.startsOn, project.endsOn)) : "";
  const ready = name.trim() !== "" && start !== "";

  const close = () => {
    if (busy) return;
    setFailed(false);
    onClose();
  };

  async function submit() {
    if (!ready) return;
    setBusy(true);
    setFailed(false);
    try {
      const values = { ...projectValues(project), name: name.trim(), startsOn: start, endsOn: end, confirmed: false };
      const id = await duplicateProject(project.id, values, assigns, { documents, people });
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.confirm(text("project.duplicate.done", { name: values.name }));
      onClose();
      void navigate(href("projectRoles", { id }));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={text("project.duplicate.title", { name: project.name })}
      footer={
        <>
          <Button onClick={close} disabled={busy}>
            {text("common.cancel")}
          </Button>
          <Button variant="primary" loading={busy} disabled={!ready} onClick={() => void submit()}>
            {text("project.duplicate.submit")}
          </Button>
        </>
      }
    >
      <div data-duplicate-project="" className="flex flex-col gap-4 text-[14px] leading-[22px]">
        <p className="m-0 text-text-secondary">{text("project.duplicate.body")}</p>
        <Field label={text("project.name")}>
          <TextInput name="duplicate-name" autoComplete="off" value={name} onChange={setName} />
        </Field>
        <Field label={text("project.duplicate.start")} hint={end ? text("project.duplicate.shift", shortPeriod(start, end)) : undefined}>
          <DateInput name="duplicate-start" value={start || null} onChange={(value) => setStart(value ?? "")} />
        </Field>
        <div className="flex flex-col gap-2.5">
          <Checkbox name="duplicate-documents" checked={documents} onChange={setDocuments}>
            {text("project.duplicate.documents")}
          </Checkbox>
          <div className="flex items-center gap-1.5">
            <Checkbox name="duplicate-people" checked={people} onChange={setPeople}>
              {text("project.duplicate.people")}
            </Checkbox>
            <HelpTip text={text("project.duplicate.people.tip")} />
          </div>
        </div>
        {failed && (
          <div role="alert">
            <InlineNotice variant="alert" title={text("common.error.generic")} />
          </div>
        )}
      </div>
    </Modal>
  );
}
