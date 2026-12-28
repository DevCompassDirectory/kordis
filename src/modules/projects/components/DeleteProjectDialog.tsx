// Project verwijderen, voor de pilot (ARCHITECTUUR 3.141): what goes with it, that the others lose their dossier
// and signature too, and the name of the project typed as it stands. The database checks it all again.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Button, Field, InlineNotice, Modal, Skeleton, TextInput } from "~/core/ui";
import { type DeletePreview, deleteProject, fetchDeletePreview } from "~/modules/projects/projects";

const countKeys = ["bookings", "dossiers", "documents", "signatures", "shifts", "inquiries", "crewRequests", "messages"] as const;

export function DeleteProjectDialog({
  open,
  onClose,
  project,
  onDeleted,
}: {
  open: boolean;
  onClose: () => void;
  project: { id: string; name: string };
  onDeleted: () => void;
}) {
  const text = useText();
  const preview = useQuery({
    queryKey: ["projectDeletePreview", project.id],
    queryFn: () => fetchDeletePreview(project.id),
    enabled: open,
    staleTime: 0,
  });
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<"name" | "disabled" | "failed" | null>(null);
  const matches = typed.trim() === project.name.trim();

  const close = () => {
    if (busy) return;
    setTyped("");
    setProblem(null);
    onClose();
  };

  async function confirm() {
    if (!matches) return setProblem("name");
    setBusy(true);
    setProblem(null);
    const result = await deleteProject(project.id, typed);
    setBusy(false);
    if (result.ok) return onDeleted();
    const code = result.error.code;
    setProblem(code === "invalid_input" ? "name" : code === "locked" ? "disabled" : "failed");
  }

  const counts = (preview.data as DeletePreview | null | undefined)?.counts;
  const disabled = preview.data?.enabled === false || problem === "disabled";
  const lines = counts
    ? countKeys
        .filter((k) => counts[k] > 0)
        .map((k) =>
          k === "dossiers" && counts.lockedDossiers > 0
            ? `${text(`project.delete.count.${k}` as TextKey, { count: counts[k] })}, ${text("project.delete.count.lockedDossiers", { count: counts.lockedDossiers })}`
            : text(`project.delete.count.${k}` as TextKey, { count: counts[k] }),
        )
    : [];

  return (
    <Modal
      open={open}
      onClose={close}
      title={text("project.delete.title", { name: project.name })}
      footer={
        <>
          <Button onClick={close} disabled={busy}>
            {text("common.cancel")}
          </Button>
          <Button variant="danger" loading={busy} disabled={disabled || !counts || !matches} onClick={() => void confirm()}>
            {text("project.menu.delete")}
          </Button>
        </>
      }
    >
      <div data-delete-project="" className="flex flex-col gap-4 text-[14px] leading-[22px]">
        <p className="m-0">{text("project.delete.body")}</p>
        {preview.isPending ? (
          <Skeleton shape="text" count={3} />
        ) : preview.isError || !preview.data ? (
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        ) : disabled ? (
          <InlineNotice title={text("project.delete.disabled")} />
        ) : (
          <>
            <div className="rounded-md bg-surface-sunken px-3.5 py-3">
              <p className="m-0 mb-1 text-[13px] font-semibold">{text("project.delete.counts.title")}</p>
              {lines.length === 0 ? (
                <p className="m-0 text-text-secondary">{text("project.delete.count.none")}</p>
              ) : (
                <ul data-delete-counts="" className="m-0 flex list-none flex-col gap-0.5 p-0 tabular-nums">
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
            {lines.length > 0 && <p className="m-0 text-text-secondary">{text("project.delete.others")}</p>}
            <Field
              label={text("project.delete.name.label")}
              hint={problem === "name" ? undefined : text("project.delete.name.hint", { name: project.name })}
              error={problem === "name" ? text("project.delete.error.name") : undefined}
            >
              <TextInput name="project-name" value={typed} onChange={setTyped} />
            </Field>
          </>
        )}
        {problem === "failed" && (
          <div role="alert">
            <InlineNotice variant="alert" title={text("common.error.generic")} />
          </div>
        )}
      </div>
    </Modal>
  );
}
