// Mijn opdrachtgevers, Bedrijven die crew bij je willen aanvragen (J10 4): a company added you as its crew supplier.
// Accepteren, or Dit is niet voor ons, which ends the relation without a notification (ARCHITECTUUR 3.107).
import { useState } from "react";
import "~/core/i18n/crew";
import { useText } from "~/core/i18n/useText";
import { Button, Card, List, ListRow, useToast } from "~/core/ui";
import { acceptSupplier, crewFailure, endSupplier, type SupplierRow } from "~/modules/crew/crewAgreements";

export function PendingClients({ rows, open, onChanged }: { rows: SupplierRow[]; open: boolean; onChanged: () => void }) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  if (rows.length === 0) return null;

  async function act(row: SupplierRow, accept: boolean) {
    setBusy(row.id);
    const result = accept ? await acceptSupplier(row.id) : await endSupplier(row.id);
    setBusy(null);
    if (!result.ok) return toast.problem(text(crewFailure(result.error)));
    toast.confirm(text(accept ? "crewAgreements.clients.accepted" : "crewAgreements.clients.declined", { name: row.name }));
    onChanged();
  }

  return (
    <Card title={text("crewAgreements.clients.pending.title")}>
      <div data-pending-clients="" className="flex flex-col">
        <List columns={["minmax(0,1fr)", "auto"]}>
          {rows.map((row) => (
            <ListRow
              key={row.id}
              stackOnPhone
              primary={text("crewAgreements.clients.pending.row", { name: row.name })}
              trailing={
                <span className="flex gap-2">
                  {open && (
                    <Button variant="primary" loading={busy === row.id} onClick={() => void act(row, true)}>
                      {text("crewAgreements.clients.accept")}
                    </Button>
                  )}
                  <Button variant="ghost" disabled={busy === row.id} onClick={() => void act(row, false)}>
                    {text("crewAgreements.clients.decline")}
                  </Button>
                </span>
              }
            />
          ))}
        </List>
      </div>
    </Card>
  );
}
