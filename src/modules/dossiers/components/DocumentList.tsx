import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { StatusChip } from "~/core/patterns";
import { Button, Card, useToast } from "~/core/ui";
import { type DossierDocument, openDocument } from "~/modules/dossiers/dossier";

/** Documenten (E8 3.10): the assignment confirmation with who signed and on whom it waits. */
export function DocumentList({ documents }: { documents: DossierDocument[] }) {
  const text = useText();
  const toast = useToast();
  return (
    <section data-documents className="flex flex-col gap-2">
      <h2 className="m-0 text-[17px] leading-[26px] font-medium">{text("dossier.documents.title")}</h2>
      {documents.length === 0 ? (
        <p className="m-0 text-[14px] text-text-secondary">{text("dossier.documents.empty")}</p>
      ) : (
        documents.map((doc) => (
          <Card key={doc.id}>
            <div data-document={doc.id} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="m-0 text-[15px] leading-[22px] font-medium">{doc.title}</p>
                <StatusChip status={{ kind: "agreement", state: doc.state }} />
              </div>
              <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-[13px] leading-5 text-text-secondary">
                {doc.signers.map((s) => (
                  <li key={s.name}>
                    {s.signedAt ? text("dossier.documents.signed", { name: s.name, date: formatMomentDate(s.signedAt) }) : text("dossier.documents.waiting", { name: s.name })}
                  </li>
                ))}
              </ul>
              <div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void openDocument(doc.filePath).catch(() => toast.problem(text("common.state.failed.title")))}
                >
                  {text("dossier.documents.open")}
                </Button>
              </div>
            </div>
          </Card>
        ))
      )}
    </section>
  );
}
