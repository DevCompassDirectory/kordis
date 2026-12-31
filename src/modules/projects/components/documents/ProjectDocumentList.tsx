// The documents of a project (E4.2 3): per document the count of signatures and per person wacht,
// getekend or tekent niet, with Herinner. Ter informatie has no signers. A withdrawn document keeps what
// was signed. The rows run from edge to edge in the card Documenten (rule 4): a row per document with Openen
// and Meer on the right, and under it a line per person.
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { wholeDates } from "~/core/i18n/wholeDates";
import { Button, Dropdown } from "~/core/ui";
import type {
  DocumentSigner,
  ProjectDocument,
} from "~/modules/projects/documents";

export interface ProjectDocumentListProps {
  documents: ProjectDocument[];
  reminding: string | null;
  onOpen: (doc: ProjectDocument) => void;
  onRemind: (signer: DocumentSigner) => void;
  onRemindAll: (doc: ProjectDocument) => void;
  onWithdraw: (doc: ProjectDocument) => void;
}

export function ProjectDocumentList({
  documents,
  reminding,
  onOpen,
  onRemind,
  onRemindAll,
  onWithdraw,
}: ProjectDocumentListProps) {
  return (
    <ul className="m-0 list-none divide-y divide-border-subtle p-0">
      {documents.map((doc) => (
        <DocumentRow
          key={doc.id}
          doc={doc}
          reminding={reminding}
          onOpen={onOpen}
          onRemind={onRemind}
          onRemindAll={onRemindAll}
          onWithdraw={onWithdraw}
        />
      ))}
    </ul>
  );
}

function DocumentRow({
  doc,
  reminding,
  onOpen,
  onRemind,
  onRemindAll,
  onWithdraw,
}: Omit<ProjectDocumentListProps, "documents"> & { doc: ProjectDocument }) {
  const text = useText();
  const open = !doc.withdrawnAt;
  const remindable = doc.signers.filter((s) => s.canRemind);
  const meta = [
    doc.requiresAll
      ? text("projectDocs.row.count", { signed: doc.signed, total: doc.total })
      : text("projectDocs.row.info"),
    doc.roleName ? text("projectDocs.row.role", { role: doc.roleName }) : null,
    text("status.document.addedOn", { date: formatMomentDate(doc.createdAt) }),
    doc.withdrawnAt
      ? text("projectDocs.row.withdrawn", {
          date: formatMomentDate(doc.withdrawnAt),
        })
      : null,
  ].filter(Boolean);
  // Intrekken ends the document: in Meer, with a line above it (rule 2).
  const menu = open ? (
    <Dropdown
      align="end"
      trigger={text("common.more")}
      items={[
        ...(remindable.length > 1
          ? [
              {
                label: text("projectDocs.remindAll"),
                onSelect: () => onRemindAll(doc),
              },
            ]
          : []),
        {
          label: text("projectDocs.withdraw"),
          onSelect: () => onWithdraw(doc),
          danger: true,
          divider: remindable.length > 1,
        },
      ]}
    />
  ) : null;

  return (
    <li
      data-project-document={doc.id}
      data-withdrawn={doc.withdrawnAt ? "true" : undefined}
      className="flex flex-col gap-3 px-4 py-3.5"
    >
      <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="m-0 text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">
            {doc.title}
          </h3>
          {/* A date never breaks in the middle when the line wraps on a phone (rule 8). */}
          <p className="m-0 text-[13px] leading-5 text-text-secondary tabular-nums">
            {wholeDates(meta.join(" · "))}
          </p>
        </div>
        <div className="flex items-center gap-2 sm:justify-end">
          <Button variant="secondary" onClick={() => onOpen(doc)}>
            {text("projectDocs.open")}
          </Button>
          {menu}
        </div>
      </div>
      {doc.requiresAll && (doc.signers.length > 0 || open) && (
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-t border-border-subtle p-0">
          {doc.signers.length === 0 && open && (
            <li className="pt-2.5 text-[13px] leading-5 text-text-secondary">
              {text("projectDocs.signers.none")}
            </li>
          )}
          {doc.signers.map((s) => (
            <li
              key={s.requestId}
              className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 last:pb-0"
            >
              <span className="text-[14px] leading-5 font-medium">
                {s.name}
              </span>
              <span className="flex items-center gap-3">
                <span className="text-[13px] leading-5 text-text-secondary tabular-nums">
                  {wholeDates(signerLine(text, s))}
                </span>
                {open && s.canRemind && (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={reminding === s.requestId}
                    onClick={() => onRemind(s)}
                  >
                    {text("projectDocs.remind")}
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function signerLine(
  text: ReturnType<typeof useText>,
  s: DocumentSigner,
): string {
  switch (s.state) {
    case "signed":
      return text("projectDocs.person.signed", {
        date: s.signedAt ? formatMomentDate(s.signedAt) : "",
      });
    case "declined":
      return text("projectDocs.person.declined", {
        reason: s.declineReason ?? "",
      });
    case "expired":
      return text("projectDocs.person.expired");
    default:
      return text("projectDocs.person.waiting");
  }
}
