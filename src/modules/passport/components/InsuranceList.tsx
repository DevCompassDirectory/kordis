// The insurances of the company (F1 3): kind, insurer and expiry, with the same watch on the date as a
// certificate (DOSSIER 6.2).
import { useState } from "react";
import { formatMoney } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { DeadlineRow } from "~/core/patterns";
import { Button, Card, ConfirmDialog, Dropdown, useToast } from "~/core/ui";
import { deleteInsurance, type Insurance, openFile } from "~/modules/passport/passport";

export function InsuranceList({ insurances, onAdd, onChanged }: { insurances: Insurance[]; onAdd: () => void; onChanged: () => void }) {
  const text = useText();
  const toast = useToast();
  const [deleting, setDeleting] = useState<Insurance | null>(null);
  return (
    <Card title={text("passport.insurance.title")} action={<Button size="sm" variant="secondary" onClick={onAdd}>{text("passport.insurance.add")}</Button>}>
      <div className="flex flex-col gap-2" data-block="insurances">
        {insurances.length === 0 && <p className="m-0 text-[15px] text-text-secondary">{text("passport.insurance.empty")}</p>}
        {insurances.map((insurance) => (
          <div key={insurance.id} data-insurance={insurance.id} className="flex flex-col gap-0.5">
            <DeadlineRow
              kind="insurance"
              title={insurance.kind}
              held
              date={insurance.validUntil}
              action={
                <Dropdown
                  align="end"
                  trigger={text("common.more")}
                  items={[
                    ...(insurance.filePath
                      ? [{ label: text("passport.certificate.view"), onSelect: () => void openFile("insurances", insurance.filePath!).catch(() => toast.problem(text("common.error.generic"))) }]
                      : []),
                    { label: text("passport.insurance.delete"), onSelect: () => setDeleting(insurance), danger: true },
                  ]}
                />
              }
            />
            <p className="m-0 text-[13px] text-text-secondary tabular-nums">
              {[insurance.insurer ? text("passport.insurance.insurerLine", { insurer: insurance.insurer }) : null, insurance.policyNumber, insurance.amountCents === null ? null : formatMoney(insurance.amountCents)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        ))}
      </div>
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={text("passport.insurance.delete.title")}
        body={text("passport.insurance.delete.body")}
        confirmVerb={text("passport.insurance.delete")}
        variant="danger"
        onConfirm={async () => {
          if (!deleting) return;
          await deleteInsurance(deleting.id);
          setDeleting(null);
          toast.confirm(text("passport.insurance.deleted"));
          onChanged();
        }}
      />
    </Card>
  );
}
