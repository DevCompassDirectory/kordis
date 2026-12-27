// E4.2 Documenten (step 2.13, ARCHITECTUUR 3.74), added in Opzet and followed in Rond maken since 27-12 (3.134): documents for everyone on the project, such as a
// werkinstructie or a huisreglement. Ter informatie, or everyone signs: then a request per person who
// accepted, and whoever comes later gets one by himself. Herinner, Herinner iedereen and Intrekken.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "~/core/ui";
import { AddDocumentDialog } from "~/modules/projects/components/documents/AddDocumentDialog";
import { ProjectDocumentList } from "~/modules/projects/components/documents/ProjectDocumentList";
import {
  type DocumentSigner,
  fetchProjectDocuments,
  openDocument,
  type ProjectDocument,
  remindSigner,
  withdrawDocument,
} from "~/modules/projects/documents";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export default function ProjectDocumentsTab({
  add = true,
}: {
  /** Document toevoegen: in Opzet; Rond maken shows who signed (P.24). */
  add?: boolean;
} = {}) {
  const text = useText();
  const toast = useToast();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const docs = useQuery({
    queryKey: ["projectDocuments", project.id],
    queryFn: () => fetchProjectDocuments(project.id),
  });
  const [adding, setAdding] = useState(false);
  const [withdrawing, setWithdrawing] = useState<ProjectDocument | null>(null);
  const [reminding, setReminding] = useState<string | null>(null);
  const refresh = () => void docs.refetch();
  const canAdd = add && !project.archivedAt && party.status === "ready";

  async function remind(signer: DocumentSigner) {
    setReminding(signer.requestId);
    const result = await remindSigner(signer.requestId);
    setReminding(null);
    if (result.ok) toast.confirm(text("projectDocs.reminded"));
    else if (
      result.error.code === "conflict" &&
      result.error.reason === "recent"
    )
      toast.problem(text("projectDocs.remindRecent"));
    else toast.problem(text("common.state.failed.title"));
    refresh();
  }

  async function remindAll(doc: ProjectDocument) {
    let count = 0;
    for (const s of doc.signers.filter((x) => x.canRemind)) {
      const result = await remindSigner(s.requestId);
      if (result.ok) count += 1;
    }
    toast.confirm(text("projectDocs.remindedAll", { count }));
    refresh();
  }

  async function open(doc: ProjectDocument) {
    await openDocument(doc.filePath).catch(() =>
      toast.problem(text("common.state.failed.title")),
    );
  }

  // The handling of this part, on the right of its header (rule 3); never again in the empty state.
  const addButton = canAdd ? (
    <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
      {text("projectDocs.add")}
    </Button>
  ) : undefined;

  let body;
  if (docs.isError) {
    body = (
      <div className="p-4">
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={refresh}
        />
      </div>
    );
  } else if (docs.isPending) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3 p-4">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else if (!docs.data) {
    body = <EmptyState title={text("common.error.notFound")} />;
  } else if (docs.data.length === 0) {
    body = (
      <EmptyState
        title={text("projectDocs.empty.title")}
        body={text("projectDocs.empty.body")}
      />
    );
  } else {
    body = (
      <ProjectDocumentList
        documents={docs.data}
        reminding={reminding}
        onOpen={(d) => void open(d)}
        onRemind={(s) => void remind(s)}
        onRemindAll={(d) => void remindAll(d)}
        onWithdraw={setWithdrawing}
      />
    );
  }

  // In Rond maken only who signed: without documents there is nothing to follow, so the part stays away (P.24).
  if (!add && docs.data && docs.data.length === 0) return null;

  return (
    <div data-tab="documents">
      <Card
        title={text("project.section.documents")}
        as="h2"
        region
        flush
        action={addButton}
        footer={
          docs.data && docs.data.length > 0 ? (
            <p className="m-0 text-[12px] leading-[18px] text-text-muted">
              {text("projectDocs.newVersion")}
            </p>
          ) : undefined
        }
      >
        {body}
      </Card>
      {adding && party.status === "ready" && (
        <AddDocumentDialog
          orgId={party.party.orgId}
          projectId={project.id}
          onClose={() => setAdding(false)}
          onDone={refresh}
        />
      )}
      {withdrawing && (
        <ConfirmDialog
          open
          onClose={() => setWithdrawing(null)}
          title={text("projectDocs.withdraw.title", {
            name: withdrawing.title,
          })}
          body={<p className="m-0">{text("projectDocs.withdraw.body")}</p>}
          confirmVerb={text("projectDocs.withdraw")}
          onConfirm={async () => {
            const result = await withdrawDocument(withdrawing.id);
            if (!result.ok) throw new Error(result.error.code);
            toast.confirm(text("projectDocs.withdrawn"));
            refresh();
          }}
        />
      )}
    </div>
  );
}
