// De eigen notitie (E12 10, P.16): a text of the company about this person, with who changed it last and when.
// Owner and planner read and write it; the person never sees it, and it never goes into a dossier, a job or an
// inquiry. Written in the card itself: Notitie schrijven or Wijzigen opens the field, Opslaan writes
// connection_notes straight (DATABASE 15.7). An empty note clears it. Longer than 2000 characters says so.
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { Button, Card, Field, Textarea, useToast } from "~/core/ui";
import {
  type ConnectionNote,
  noteMax,
  saveNote,
} from "~/modules/network/network";

export interface NoteBlockProps {
  orgId: string;
  connectionId: string;
  name: string;
  note: ConnectionNote | null;
}

export function NoteBlock({ orgId, connectionId, name, note }: NoteBlockProps) {
  const text = useText();
  const toast = useToast();
  const queries = useQueryClient();
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tooLong, setTooLong] = useState(false);
  const current = note?.note ?? null;
  const editing = draft !== null;

  async function save() {
    if (draft === null) return;
    if (draft.trim().length > noteMax) return setTooLong(true);
    setBusy(true);
    try {
      await saveNote(orgId, connectionId, draft);
      toast.confirm(text("person.note.saved"));
      setDraft(null);
      setTooLong(false);
      void queries.invalidateQueries({
        queryKey: ["connectionNote", connectionId],
      });
      void queries.invalidateQueries({ queryKey: ["networkNotes", orgId] });
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      title={text("person.note.title")}
      action={
        editing ? undefined : (
          <Button size="sm" onClick={() => setDraft(current ?? "")}>
            {text(current ? "common.edit" : "person.note.add")}
          </Button>
        )
      }
    >
      <div data-note="" className="flex flex-col gap-3">
        {editing ? (
          <>
            <Field
              label={text("person.note.label", { name })}
              hint={text("person.note.hint", { name })}
              error={tooLong ? text("person.note.error") : undefined}
            >
              <Textarea
                name="note"
                value={draft}
                rows={5}
                onChange={(value) => {
                  setDraft(value);
                  if (tooLong && value.trim().length <= noteMax)
                    setTooLong(false);
                }}
              />
            </Field>
            <div className="flex flex-wrap gap-2 max-sm:flex-col">
              <Button
                variant="primary"
                loading={busy}
                onClick={() => void save()}
                className="max-sm:w-full"
              >
                {text("common.save")}
              </Button>
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setDraft(null);
                  setTooLong(false);
                }}
                className="max-sm:w-full"
              >
                {text("common.cancel")}
              </Button>
            </div>
          </>
        ) : current ? (
          <>
            <p
              data-note-text=""
              className="m-0 text-[14px] leading-[22px] whitespace-pre-line [overflow-wrap:anywhere]"
            >
              {current}
            </p>
            {note && (
              <p className="m-0 text-[12px] leading-[18px] text-text-muted">
                {text("person.note.edited", {
                  name: note.updatedBy ?? "",
                  date: formatMomentDate(note.updatedAt),
                })}
              </p>
            )}
          </>
        ) : (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("person.note.empty")}
          </p>
        )}
      </div>
    </Card>
  );
}
