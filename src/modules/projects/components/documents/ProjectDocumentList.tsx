// The documents of a project (E4.2 3): per document the count of signatures and per person wacht,
// getekend or tekent niet, with Herinner. Ter informatie has no signers. A withdrawn document keeps what
// was signed.
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Card, Dropdown } from "~/core/ui";
import type { DocumentSigner, ProjectDocument } from "~/modules/projects/documents";

export interface ProjectDocumentListProps {
  documents: ProjectDocument[];
  reminding: string | null;
  onOpen: (doc: ProjectDocument) => void;
  onRemind: (signer: DocumentSigner) => void;
  onRemindAll: (doc: ProjectDocument) => void;
  onWithdraw: (doc: ProjectDocument) => void;
}

export function ProjectDocumentList({ documents, reminding, onOpen, onRemind, onRemindAll, onWithdraw }: ProjectDocumentListProps) {
  return (
    <div className="flex flex-col gap-4">
      {documents.map((doc) => (
        <DocumentCard key={doc.id} doc={doc} reminding={reminding} onOpen={onOpen} onRemind={onRemind} onRemindAll={onRemindAll} onWithdraw={onWithdraw} />
      ))}
    </div>
  );
}

function DocumentCard({ doc, reminding, onOpen, onRemind, onRemindAll, onWithdraw }: Omit<ProjectDocumentListProps, "documents"> & { doc: ProjectDocument }) {
  const text = useText();
  const open = !doc.withdrawnAt;
  const remindable = doc.signers.filter((s) => s.canRemind);
  const meta = [
    doc.requiresAll ? text("projectDocs.row.count", { signed: doc.signed, total: doc.total }) : text("projectDocs.row.info"),
    text("status.document.addedOn", { date: formatMomentDate(doc.createdAt) }),
    doc.withdrawnAt ? text("projectDocs.row.withdrawn", { date: formatMomentDate(doc.withdrawnAt) }) : null,
  ].filter(Boolean);
  const menu = open ? (
    <Dropdown
      align="end"
      trigger={text("common.more")}
      items={[
        ...(remindable.length > 1 ? [{ label: text("projectDocs.remindAll"), onSelect: () => onRemindAll(doc) }] : []),
        { label: text("projectDocs.withdraw"), onSelect: () => onWithdraw(doc) },
      ]}
    />
  ) : null;

  return (
    <div data-project-document={doc.id} data-withdrawn={doc.withdrawnAt ? "true" : undefined}>
      <Card
        title={doc.title}
        action={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => onOpen(doc)}>
              {text("projectDocs.open")}
            </Button>
            {menu}
          </div>
        }
      >
        <p className="m-0 text-[13px] text-text-secondary tabular-nums">{meta.join(" · ")}</p>
        {doc.requiresAll && (
          <ul className="m-0 mt-3 flex list-none flex-col p-0">
            {doc.signers.length === 0 && open && <li className="text-[14px] text-text-secondary">{text("projectDocs.signers.none")}</li>}
            {doc.signers.map((s) => (
              <li key={s.requestId} className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle py-2.5 last:border-b-0">
                <span className="text-[14px] font-medium">{s.name}</span>
                <span className="flex items-center gap-3">
                  <span className="text-[13px] text-text-secondary tabular-nums">{signerLine(text, s)}</span>
                  {open && s.canRemind && (
                    <Button variant="secondary" size="sm" loading={reminding === s.requestId} onClick={() => onRemind(s)}>
                      {text("projectDocs.remind")}
                    </Button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function signerLine(text: ReturnType<typeof useText>, s: DocumentSigner): string {
  switch (s.state) {
    case "signed":
      return text("projectDocs.person.signed", { date: s.signedAt ? formatMomentDate(s.signedAt) : "" });
    case "declined":
      return text("projectDocs.person.declined", { reason: s.declineReason ?? "" });
    case "expired":
      return text("projectDocs.person.expired");
    default:
      return text("projectDocs.person.waiting");
  }
}
