import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { StatusChip } from "~/core/patterns";
import { useState } from "react";
import { Button, Card, ConfirmDialog, useToast } from "~/core/ui";
import { type DossierDocument, openDocument, withdrawConfirmation } from "~/modules/dossiers/dossier";

/**
 * Documenten (E8 3.10): the assignment confirmation with who signed and on whom it waits. Whoever decides
 * may withdraw it while it waits (E8 4); signed, it opens with the evidence sheet behind it.
 */
export function DocumentList({ documents, canWithdraw = false, onChanged }: { documents: DossierDocument[]; canWithdraw?: boolean; onChanged?: () => void }) {
  const text = useText();
  const toast = useToast();
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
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
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void openDocument(doc.filePath).catch(() => toast.problem(text("common.state.failed.title")))}
                >
                  {text("dossier.documents.open")}
                </Button>
                {canWithdraw && doc.state === "awaiting_signature" && (
                  <Button variant="ghost" size="sm" onClick={() => setWithdrawing(doc.id)}>
                    {text("dossier.agreement.withdraw")}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))
      )}
      <ConfirmDialog
        open={withdrawing !== null}
        onClose={() => setWithdrawing(null)}
        title={text("dossier.agreement.withdraw")}
        body={text("dossier.agreement.withdraw.body")}
        confirmVerb={text("dossier.agreement.withdraw")}
        variant="danger"
        onConfirm={async () => {
          if (!withdrawing) return;
          const result = await withdrawConfirmation(withdrawing);
          setWithdrawing(null);
          if (!result.ok) return toast.problem(text("common.error.generic"));
          toast.confirm(text("dossier.agreement.withdraw.done"));
          onChanged?.();
        }}
      />
    </section>
  );
}
