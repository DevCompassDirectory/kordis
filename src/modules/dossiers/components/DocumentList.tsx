import { useState } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import { openDocument } from "~/core/data/openDocument";
import { useText } from "~/core/i18n/useText";
import { StatusChip } from "~/core/patterns";
import { Button, Card, ConfirmDialog, Dropdown, useToast } from "~/core/ui";
import {
  type DossierDocument,
  withdrawConfirmation,
} from "~/modules/dossiers/dossier";
import { wholeDates } from "~/core/i18n/wholeDates";

/**
 * Documenten (E8 3.10): one card, a row per document with who signed and on whom it waits, and on the right
 * where it stands and Openen. Whoever decides may withdraw a confirmation while it waits (E8 4); that ends
 * something, so it stands in Meer. Signed, it opens with the evidence sheet behind it.
 */
export function DocumentList({
  documents,
  canWithdraw = false,
  onChanged,
}: {
  documents: DossierDocument[];
  canWithdraw?: boolean;
  onChanged?: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
  return (
    <div data-documents="">
      <Card
        title={text("dossier.documents.title")}
        count={documents.length > 0 ? documents.length : undefined}
        as="h2"
        region
        flush
      >
        {documents.length === 0 ? (
          <p className="m-0 px-4 py-3.5 text-[14px] leading-[22px] text-text-secondary">
            {text("dossier.documents.empty")}
          </p>
        ) : (
          <ul className="m-0 list-none divide-y divide-border-subtle p-0">
            {documents.map((doc) => (
              <li
                key={doc.id}
                data-document={doc.id}
                className="grid gap-x-4 gap-y-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="m-0 text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">
                    {doc.title}
                  </p>
                  <ul className="m-0 flex list-none flex-col p-0 text-[13px] leading-5 text-text-secondary">
                    {doc.signers.map((s, index) => (
                      <li key={index}>
                        {s.signedAt
                          ? wholeDates(
                              text("dossier.documents.signed", {
                                name: s.name,
                                date: formatMomentDate(s.signedAt),
                              }),
                            )
                          : text("dossier.documents.waiting", {
                              name: s.name,
                            })}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <StatusChip
                    status={{ kind: "agreement", state: doc.state }}
                  />
                  <Button
                    variant="secondary"
                    onClick={() =>
                      void openDocument(doc.filePath).catch(() =>
                        toast.problem(text("common.state.failed.title")),
                      )
                    }
                  >
                    {text("dossier.documents.open")}
                  </Button>
                  {canWithdraw && doc.state === "awaiting_signature" && (
                    <Dropdown
                      align="end"
                      trigger={text("common.more")}
                      items={[
                        {
                          label: text("dossier.agreement.withdraw"),
                          onSelect: () => setWithdrawing(doc.id),
                          danger: true,
                        },
                      ]}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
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
    </div>
  );
}
