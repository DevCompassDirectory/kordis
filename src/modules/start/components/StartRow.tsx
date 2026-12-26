// One line of the Startpunt (E1 3): a sentence that says what is to be done, and the way to the page where it
// is done. A line that waits for someone else has Herinner, at most once a day per person (E1 4). Never an
// outcome and never a price.
import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing, ListRow, useToast } from "~/core/ui";
import { remindBooking, useOpenDossier } from "~/modules/projects";
import { remindSignature } from "~/modules/signing";
import { daysFrom, type StartRow as Row } from "~/modules/start/start";

/** vandaag, morgen or over N dagen (E1, start.when). */
export function whenText(
  text: TextFunction,
  today: string,
  day: string,
): string {
  const days = daysFrom(today, day);
  return days <= 0
    ? text("start.when.today")
    : days === 1
      ? text("start.when.tomorrow")
      : text("start.when.days", { count: days });
}

/** The sentence of a line. */
export function rowText(text: TextFunction, row: Row, today: string): string {
  switch (row.kind) {
    case "complete":
      return text("start.row.complete", {
        name: row.name,
        projectName: row.projectName,
      });
    case "lock":
      return text("start.row.lock", {
        name: row.name,
        projectName: row.projectName,
      });
    case "lock_lead":
      return text("start.row.lock.lead", { name: row.name });
    case "proposal":
      return text("start.row.proposal", { name: row.name });
    case "agreement":
      return text("start.row.agreement", { name: row.name });
    case "assign":
      return text("start.row.assign", {
        count: row.count,
        inquiryName: row.inquiryName,
      });
    case "sign":
      return text("start.row.sign", { document: row.document });
    case "certificate":
      return text("start.row.certificate", {
        certificate: row.certificate,
        name: row.name,
        date: formatDay(row.date),
      });
    case "intake":
      return text("start.row.intake", {
        name: row.name,
        date: formatDay(row.date),
      });
    case "abroad":
      return text("start.row.abroad", {
        item: row.item,
        name: row.name,
        date: formatDay(row.date),
      });
    case "inquiryDue":
      return text("start.row.inquiryDue", {
        inquiryName: row.inquiryName,
        when: whenText(text, today, row.date),
      });
    case "noAnswer":
      return text("start.row.noAnswer", {
        name: row.name,
        date: formatMomentDate(row.since),
      });
    case "noSignature":
      return text("start.row.noSignature", {
        name: row.name,
        date: formatMomentDate(row.since),
      });
    case "project":
      return text("start.row.project", {
        projectName: row.projectName,
        when: whenText(text, today, row.startsOn),
        complete: row.complete,
        total: row.total,
      });
  }
}

/**
 * Where a line goes: the page of the action. Null only for a job to complete that has no dossier yet: then
 * Afronden starts it first, as on the tab Mensen.
 */
export function rowHref(row: Row): string | null {
  switch (row.kind) {
    case "complete":
      return row.dossierId
        ? href("dossierComplete", { id: row.dossierId })
        : null;
    case "lock":
    case "lock_lead":
      return href("dossier", { id: row.dossierId });
    case "proposal":
      // Where the company answers a proposal of the worker: the proposals in Inhuur (J2 3).
      return `${href("projectTeam", { id: row.projectId })}#voorstellen`;
    case "agreement":
      return href("networkPerson", { id: row.connectionId });
    case "assign":
    case "inquiryDue":
      return href("inquiry", { id: row.inquiryId });
    case "sign":
      return href("signingDocument", { id: row.requestId });
    case "noAnswer":
      return href("projectTeam", { id: row.projectId });
    case "certificate":
    case "intake":
      return href("projectDossiers", { id: row.projectId });
    case "abroad":
      return `${href("projectDossiers", { id: row.projectId })}#buitenland`;
    case "noSignature":
      // A standing agreement has no project: then the document itself, where Herinner is too.
      return row.projectId
        ? `${href("projectDossiers", { id: row.projectId })}#documenten`
        : href("signingDocument", { id: row.requestId });
    case "project":
      return href("project", { id: row.projectId });
  }
}

/** The project of a line whose sentence does not name it, as a second value. */
function rowProject(row: Row): string | null {
  switch (row.kind) {
    case "proposal":
    case "lock_lead":
    case "certificate":
    case "intake":
    case "abroad":
    case "noAnswer":
    case "sign":
    case "noSignature":
      return row.projectName;
    default:
      return null;
  }
}

/** tag: the label of its group, when the groups stand together in Wat op je wacht (D.7c). */
export function StartRow({
  row,
  today,
  onChanged,
  tag,
}: {
  row: Row;
  today: string;
  onChanged: () => void;
  tag?: ReactNode;
}) {
  const text = useText();
  const sentence = rowText(text, row, today);
  const to = rowHref(row);
  // Always two values, so the columns of a group line up; an empty one takes no room.
  const project = rowProject(row) ?? "";

  if (row.kind === "noAnswer" || row.kind === "noSignature") {
    return (
      <WaitingRow
        row={row}
        sentence={sentence}
        to={to!}
        project={project}
        onChanged={onChanged}
        tag={tag}
      />
    );
  }
  if (to === null && row.kind === "complete")
    return (
      <OpenRow
        bookingId={row.bookingId}
        sentence={sentence}
        project={project}
        tag={tag}
      />
    );
  return (
    <ListRow
      href={to ?? undefined}
      primary={sentence}
      secondary={[project, tag ?? ""]}
      stackOnPhone
    />
  );
}

/** Afronden of a job without a dossier: it is started first (useOpenDossier), then E9 opens. */
function OpenRow({
  bookingId,
  sentence,
  project,
  tag,
}: {
  bookingId: string;
  sentence: string;
  project: string;
  tag?: ReactNode;
}) {
  const text = useText();
  const open = useOpenDossier();
  const [busy, setBusy] = useState(false);
  return (
    <ListRow
      primary={sentence}
      secondary={[project, tag ?? ""]}
      stackOnPhone
      trailing={
        <Button
          size="sm"
          loading={busy}
          onClick={() => {
            setBusy(true);
            void open(bookingId, "complete").finally(() => setBusy(false));
          }}
        >
          {text("status.step.action.you_complete")}
        </Button>
      }
    />
  );
}

/** A line that waits for someone else: the sentence leads to the job, Herinner stands next to it (E1 4). */
function WaitingRow({
  row,
  sentence,
  to,
  project,
  onChanged,
  tag,
}: {
  row: Extract<Row, { kind: "noAnswer" | "noSignature" }>;
  sentence: string;
  to: string;
  project: string;
  onChanged: () => void;
  tag?: ReactNode;
}) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [reminded, setReminded] = useState(false);
  const remindedToday = row.kind === "noAnswer" && row.remindedToday;
  const canRemind = row.canRemind && !remindedToday && !reminded;

  async function remind() {
    setBusy(true);
    const result =
      row.kind === "noAnswer"
        ? await remindBooking(row.bookingId)
        : await remindSignature(row.requestId);
    setBusy(false);
    if (result.ok) {
      setReminded(true);
      toast.confirm(text("status.step.reminded"));
      onChanged();
    } else if (
      (result.error.code === "rate_limited" &&
        result.error.reason === "today") ||
      (result.error.code === "conflict" && result.error.reason === "recent")
    ) {
      // This person had a reminder today: remind-booking says rate_limited with reason today, remind-signature
      // conflict with reason recent. Without that reason it is something else, such as signed in the meantime.
      setReminded(true);
      toast.confirm(text("status.step.remindLimit"));
    } else if (result.error.code === "rate_limited") {
      // Too many reminders in an hour, by you: about you, not about this person.
      toast.problem(
        text("common.error.tooMany", { minutes: result.error.minutes ?? 60 }),
      );
    } else if (result.error.code === "conflict") {
      // The request no longer waits, for instance it was signed: the row goes once the group is read again.
      onChanged();
    } else {
      toast.problem(text("common.state.failed.title"));
    }
  }

  return (
    <ListRow
      primary={
        <Link
          to={to}
          className={cx(
            "rounded-sm text-inherit no-underline hover:underline",
            focusRing,
          )}
        >
          {sentence}
        </Link>
      }
      secondary={[
        project,
        remindedToday ? text("status.step.remindLimit") : (tag ?? ""),
      ]}
      stackOnPhone
      trailing={
        canRemind ? (
          <Button size="sm" loading={busy} onClick={() => void remind()}>
            {text("status.step.action.invited")}
          </Button>
        ) : undefined
      }
    />
  );
}
