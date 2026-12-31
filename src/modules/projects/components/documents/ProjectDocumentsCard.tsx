// Documenten, next to Opzet (E4.2, O.47a, O.47c): what everyone on the project or one role reads or signs, and adding one. Who
// signed, reminding and withdrawing stand in Dossiers.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { openDocument } from "~/core/data/openDocument";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { Plus } from "lucide-react";
import { Button, Card, cx, ErrorState, focusRing, InfoTip, Skeleton, useToast } from "~/core/ui";
import { AddDocumentDialog } from "~/modules/projects/components/documents/AddDocumentDialog";
import { fetchProjectDocuments } from "~/modules/projects/documents";
import type { Project } from "~/modules/projects/projects";
import { useProjectRoles } from "~/modules/projects/useRoles";

export function ProjectDocumentsCard({ project }: { project: Project }) {
  const text = useText();
  const toast = useToast();
  const party = useActiveParty();
  const docs = useQuery({ queryKey: ["projectDocuments", project.id], queryFn: () => fetchProjectDocuments(project.id) });
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const roles = useProjectRoles(project.id, orgId);
  const [adding, setAdding] = useState(false);
  const shown = (docs.data ?? []).filter((d) => !d.withdrawnAt);
  const canAdd = !project.archivedAt && Boolean(docs.data && roles.data);
  return (
    <Card title={text("projectDocs.card.title")} tip={<InfoTip text={text("projectDocs.card.tip")} />} as="h2" region flush>
      {docs.isError ? (
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void docs.refetch()} />
      ) : docs.isPending ? (
        <div aria-hidden="true" className="p-4">
          <Skeleton shape="row" />
        </div>
      ) : shown.length === 0 ? (
        <p className="m-0 px-4 py-3.5 text-[13px] leading-5 text-text-secondary sm:px-5">{text("projectDocs.empty.body")}</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {shown.map((doc) => (
            <li key={doc.id} className="border-b border-border-faint last:border-b-0">
              <button
                type="button"
                data-document={doc.id}
                onClick={() => void openDocument(doc.filePath).catch(() => toast.problem(text("common.state.failed.title")))}
                className={cx("group flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left sm:px-5", focusRing, "focus-visible:-outline-offset-2")}
              >
                <span
                  aria-hidden="true"
                  className="flex size-8 flex-none items-center justify-center rounded-md bg-surface-sunken text-[10px] font-bold text-text-secondary"
                >
                  {text("projectDocs.card.pdf")}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-[14px] leading-[21px] font-[550] [overflow-wrap:anywhere] group-hover:text-interactive">{doc.title}</span>
                  <span className="text-[13px] leading-[19px] text-text-secondary tabular-nums">
                    {[
                      doc.requiresAll ? text("projectDocs.card.sign", { signed: doc.signed, total: doc.total }) : text("projectDocs.card.read"),
                      ...(doc.roleName ? [text("projectDocs.row.role", { role: doc.roleName })] : []),
                    ].join(" · ")}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {canAdd && (
        <div className="border-t border-border-faint px-4 py-3.5 sm:px-5">
          <Button size="sm" block icon={<Plus aria-hidden="true" className="size-3.5" />} onClick={() => setAdding(true)}>
            {text("projectDocs.add")}
          </Button>
        </div>
      )}
      {adding && orgId && (
        <AddDocumentDialog orgId={orgId} projectId={project.id} roles={roles.data ?? []} onClose={() => setAdding(false)} onDone={() => void docs.refetch()} />
      )}
    </Card>
  );
}
