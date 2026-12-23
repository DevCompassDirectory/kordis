import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Card, Checkbox, Field, Textarea, useToast } from "~/core/ui";
import { type DossierViewpoint, saveViewpointNote } from "~/modules/dossiers/dossier";

/**
 * Wat aandacht vraagt (E8 3.5, DOSSIER 4.5 and 10.7): per viewpoint towards employment a note and the
 * proposed clause for the assignment confirmation, with the choice to include it. A clause with brackets
 * left cannot be included.
 */
export function AttentionPanel({ dossierId, viewpoints, editable, onSaved }: { dossierId: string; viewpoints: DossierViewpoint[]; editable: boolean; onSaved: () => void }) {
  const text = useText();
  const attention = viewpoints.filter((v) => v.direction === "employment");
  if (attention.length === 0) return null;
  return (
    <section data-attention className="flex flex-col gap-3">
      <h2 className="m-0 text-[17px] leading-[26px] font-medium">{text("dossier.attention.title")}</h2>
      {editable && <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("dossier.attention.lead")}</p>}
      {attention.map((viewpoint) => (
        <AttentionItem key={viewpoint.key} dossierId={dossierId} viewpoint={viewpoint} editable={editable} onSaved={onSaved} />
      ))}
    </section>
  );
}

function AttentionItem({ dossierId, viewpoint, editable, onSaved }: { dossierId: string; viewpoint: DossierViewpoint; editable: boolean; onSaved: () => void }) {
  const text = useText();
  const toast = useToast();
  const [note, setNote] = useState(viewpoint.note ?? "");
  const [clause, setClause] = useState(viewpoint.clause ?? "");
  const [include, setInclude] = useState(viewpoint.includeClause);
  const [busy, setBusy] = useState(false);
  const brackets = clause.includes("[");

  async function save() {
    setBusy(true);
    const result = await saveViewpointNote(dossierId, viewpoint.key, note, include && !brackets, viewpoint.clause === null ? null : clause);
    setBusy(false);
    if (result === "ok") {
      toast.confirm(text("dossier.attention.saved"));
      onSaved();
    } else {
      toast.problem(text("common.state.failed.title"));
    }
  }

  if (!editable) {
    return (
      <Card>
        <div data-attention-item={viewpoint.key} className="flex flex-col gap-2">
          <p className="m-0 text-[15px] leading-[22px] font-medium">{viewpoint.name}</p>
          {viewpoint.note && <p className="m-0 text-[14px] leading-[22px]">{viewpoint.note}</p>}
          {viewpoint.includeClause && viewpoint.clause && (
            <>
              <p className="m-0 text-[12px] text-text-muted">{text("dossier.attention.clause")}</p>
              <p className="m-0 text-[14px] leading-[22px]">{viewpoint.clause}</p>
            </>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div data-attention-item={viewpoint.key} className="flex flex-col gap-3">
        <p className="m-0 text-[15px] leading-[22px] font-medium">{viewpoint.name}</p>
        <Field label={text("dossier.attention.note")}>
          <Textarea name={`attention-${viewpoint.key}-note`} value={note} onChange={setNote} rows={3} />
        </Field>
        {viewpoint.clause === null ? (
          <p className="m-0 text-[13px] leading-5 text-text-muted">{text("dossier.attention.clause.none")}</p>
        ) : (
          <>
            <Field label={text("dossier.attention.clause")} hint={brackets ? text("dossier.attention.clause.brackets") : undefined}>
              <Textarea name={`attention-${viewpoint.key}-clause`} value={clause} onChange={setClause} rows={3} />
            </Field>
            <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("dossier.attention.clause.warn")}</p>
            {!brackets && (
              <Checkbox name={`attention-${viewpoint.key}-include`} checked={include} onChange={setInclude}>
                {text("dossier.attention.clause.include")}
              </Checkbox>
            )}
          </>
        )}
        <div>
          <Button variant="secondary" loading={busy} onClick={() => void save()}>
            {text("common.save")}
          </Button>
        </div>
      </div>
    </Card>
  );
}
