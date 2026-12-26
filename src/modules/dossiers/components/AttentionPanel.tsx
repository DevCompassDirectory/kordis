import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Card, Checkbox, Field, Textarea, useToast } from "~/core/ui";
import {
  type DossierViewpoint,
  saveViewpointNote,
} from "~/modules/dossiers/dossier";

/**
 * Wat aandacht vraagt (E8 3.5, DOSSIER 4.5 and 10.7): one card, per viewpoint towards employment a part with a
 * note and the proposed clause for the assignment confirmation, with the choice to include it. A clause with
 * brackets left cannot be included.
 */
export function AttentionPanel({
  dossierId,
  viewpoints,
  editable,
  onSaved,
}: {
  dossierId: string;
  viewpoints: DossierViewpoint[];
  editable: boolean;
  onSaved: () => void;
}) {
  const text = useText();
  const attention = viewpoints.filter((v) => v.direction === "employment");
  if (attention.length === 0) return null;
  return (
    <div data-attention="">
      <Card
        title={text("dossier.attention.title")}
        count={attention.length}
        as="h2"
        region
        flush
      >
        {editable && (
          <p className="m-0 border-b border-border-subtle px-4 py-3 text-[14px] leading-[22px] text-text-secondary">
            {text("dossier.attention.lead")}
          </p>
        )}
        <ul className="m-0 list-none divide-y divide-border-subtle p-0">
          {attention.map((viewpoint) => (
            <AttentionItem
              key={viewpoint.key}
              dossierId={dossierId}
              viewpoint={viewpoint}
              editable={editable}
              onSaved={onSaved}
            />
          ))}
        </ul>
      </Card>
    </div>
  );
}

function AttentionItem({
  dossierId,
  viewpoint,
  editable,
  onSaved,
}: {
  dossierId: string;
  viewpoint: DossierViewpoint;
  editable: boolean;
  onSaved: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [note, setNote] = useState(viewpoint.note ?? "");
  const [clause, setClause] = useState(viewpoint.clause ?? "");
  const [include, setInclude] = useState(viewpoint.includeClause);
  const [busy, setBusy] = useState(false);
  const brackets = clause.includes("[");

  async function save() {
    setBusy(true);
    const result = await saveViewpointNote(
      dossierId,
      viewpoint.key,
      note,
      include && !brackets,
      viewpoint.clause === null ? null : clause,
    );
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
      <li
        data-attention-item={viewpoint.key}
        className="flex flex-col gap-1 px-4 py-3.5"
      >
        <p className="m-0 text-[14px] leading-5 font-semibold">
          {viewpoint.name}
        </p>
        {viewpoint.note && (
          <p className="m-0 text-[14px] leading-[22px]">{viewpoint.note}</p>
        )}
        {viewpoint.includeClause && viewpoint.clause && (
          <div className="mt-1 flex flex-col gap-0.5">
            <p className="m-0 text-[12px] leading-[18px] text-text-muted">
              {text("dossier.attention.clause")}
            </p>
            <p className="m-0 text-[14px] leading-[22px]">{viewpoint.clause}</p>
          </div>
        )}
      </li>
    );
  }

  return (
    <li
      data-attention-item={viewpoint.key}
      className="flex flex-col gap-4 px-4 py-4"
    >
      <p className="m-0 text-[14px] leading-5 font-semibold">
        {viewpoint.name}
      </p>
      <Field label={text("dossier.attention.note")}>
        <Textarea
          name={`attention-${viewpoint.key}-note`}
          value={note}
          onChange={setNote}
          rows={3}
        />
      </Field>
      {viewpoint.clause === null ? (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("dossier.attention.clause.none")}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <Field
            label={text("dossier.attention.clause")}
            hint={
              brackets ? text("dossier.attention.clause.brackets") : undefined
            }
          >
            <Textarea
              name={`attention-${viewpoint.key}-clause`}
              value={clause}
              onChange={setClause}
              rows={3}
            />
          </Field>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("dossier.attention.clause.warn")}
          </p>
          {!brackets && (
            <Checkbox
              name={`attention-${viewpoint.key}-include`}
              checked={include}
              onChange={setInclude}
            >
              {text("dossier.attention.clause.include")}
            </Checkbox>
          )}
        </div>
      )}
      <div>
        <Button variant="secondary" loading={busy} onClick={() => void save()}>
          {text("common.save")}
        </Button>
      </div>
    </li>
  );
}
