// E4.2 Documenten in Dossiers (step 2.13, ARCHITECTUUR 3.74, 3.134): who signed the documents for everyone on the project, such as a
// werkinstructie or a huisreglement. Ter informatie, or everyone signs: then a request per person who
// accepted, and whoever comes later gets one by himself. Herinner, Herinner iedereen and Intrekken.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { openDocument } from "~/core/data/openDocument";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "~/core/ui";
import { ProjectDocumentList } from "~/modules/projects/components/documents/ProjectDocumentList";
import {
  type DocumentSigner,
  fetchProjectDocuments,
  type ProjectDocument,
  remindSigner,
  withdrawDocument,
} from "~/modules/projects/documents";
import { partiesKey } from "~/modules/projects/parties";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export default function ProjectDocumentsTab() {
  const text = useText();
  const toast = useToast();
  const { project } = useProjectOutlet();
  const docs = useQuery({
    queryKey: ["projectDocuments", project.id],
    queryFn: () => fetchProjectDocuments(project.id),
  });
  const [withdrawing, setWithdrawing] = useState<ProjectDocument | null>(null);
  const [reminding, setReminding] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const refresh = () => {
    void docs.refetch();
    void queryClient.invalidateQueries({ queryKey: partiesKey(project.id) });
  };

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

  // Adding one happens in Opzet: without documents there is nothing to follow, so the part stays away (P.24).
  if (docs.data && docs.data.length === 0) return null;

  return (
    <div data-tab="documents">
      <Card
        title={text("project.section.documents")}
        as="h2"
        region
        flush
        // Adding one, and a new version, happen in Opzet (O.53a, the proef).
        action={
          <Button variant="ghost" size="sm" href={href("projectRoles", { id: project.id })}>
            {text("people.parties.documents.toSetup")}
          </Button>
        }
        footer={
          <p className="m-0 text-[12px] leading-[18px] text-text-muted">
            {text("people.parties.documents.add")} {text("projectDocs.newVersion")}
          </p>
        }
      >
        {body}
      </Card>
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
