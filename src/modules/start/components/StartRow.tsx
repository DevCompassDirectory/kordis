// One row of Wat op je wacht (E1 3, O.43): what is to be done, a line that says more, the label of its group and a
// button with a verb that opens it. Never an outcome and never a price.
import { Fragment, type ReactNode, useState } from "react";
import { HelpTip } from "~/core/content/HelpTip";
import { formatList, formatShortDay, today as dayOf } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Pill } from "~/core/ui";
import { useOpenDossier } from "~/modules/projects";
import { daysFrom, type StartGroup, type StartRow as Row } from "~/modules/start/start";

/** Within two weeks the first shift stands in bold: a reminder, never a block (E1 3). */
const SOON = 14;
/** More days than this are counted, not named. */
const NAMED_DAYS = 3;

/** vandaag, morgen or over N dagen. */
function whenText(text: TextFunction, today: string, day: string): string {
  const days = daysFrom(today, day);
  return days <= 0 ? text("start.when.today") : days === 1 ? text("start.when.tomorrow") : text("start.when.days", { count: days });
}

interface RowView {
  title: string;
  tip?: string;
  /** The line below, joined with a dot; what is empty is left out. */
  facts: ReactNode[];
  action: string;
  /** Null only for a job without a dossier: Afronden starts it first, as on Dossiers of the project. */
  to: string | null;
}

export function rowView(text: TextFunction, row: Row, today: string): RowView {
  const first = (day: string) => text("start.first", { day: formatShortDay(day) });
  /** For a dossier: it has to be done before the first shift. Red only when that day has passed (ARCHITECTUUR 3.147). */
  const deadline = (day: string, ...rest: ReactNode[]): ReactNode[] => {
    const days = daysFrom(today, day);
    if (days > SOON) return [...rest, first(day)];
    return days < 0
      ? [
          <strong key="first" className="font-semibold text-danger-fg">
            {text("start.first.past")}
          </strong>,
          ...rest,
        ]
      : [
          <strong key="first" className="font-semibold text-text-primary">
            {text("start.first.soon", { when: whenText(text, today, day) })}
          </strong>,
          ...rest,
        ];
  };
  const team = (id: string) => href("projectTeam", { id });

  switch (row.kind) {
    case "choose":
      return {
        title: text("start.row.choose", { projectName: row.projectName }),
        facts: [
          text("start.row.choose.names", { count: row.count }),
          row.crew > 0 &&
            (row.supplierName
              ? text("start.row.choose.supplier", { name: row.supplierName, count: row.crew })
              : text("start.row.choose.suppliers", { count: row.crew })),
          first(row.startsOn),
        ],
        action: text("start.action.choose"),
        to: team(row.projectId),
      };
    case "confirmPlanning":
      return {
        title: text("start.row.confirm", { projectName: row.projectName }),
        facts: [text("start.row.confirm.filled", { count: row.count }), text("start.row.confirm.firm", { count: row.count }), first(row.startsOn)],
        action: text("start.action.confirm"),
        to: team(row.projectId),
      };
    case "otherTerms":
      return {
        title: text("start.row.otherTerms", { name: row.name }),
        facts: [text("start.row.otherTerms.note"), row.projectName, first(row.startsOn)],
        action: text("start.action.answer"),
        to: `${href("projectAsk", { id: row.projectId })}?persoon=${row.recipientId}`,
      };
    case "proposal":
      return {
        title: text("start.row.proposal", { name: row.name }),
        facts: [row.projectName, first(row.startsOn)],
        action: text("start.action.answer"),
        to: `${team(row.projectId)}#voorstellen`,
      };
    case "complete":
      return {
        title: text("start.row.complete", { name: row.name }),
        facts: deadline(row.startsOn, row.projectName, row.roles),
        action: text("start.action.complete"),
        to: row.dossierId ? href("dossierComplete", { id: row.dossierId }) : null,
      };
    case "lock":
      return {
        title: text("start.row.lock", { name: row.name }),
        facts: deadline(row.startsOn, text("start.row.lock.note"), row.projectName),
        action: text("start.action.lock"),
        to: href("dossier", { id: row.dossierId }),
      };
    case "sign":
      return {
        title:
          row.name && row.documentKind === "agreement"
            ? text("start.row.sign.confirmation", { name: row.name })
            : row.name && row.documentKind === "standing_agreement"
              ? text("start.row.sign.standing", { name: row.name })
              : text("start.row.sign", { document: row.document }),
        facts: [row.projectName],
        action: text("start.action.sign"),
        to: href("signingDocument", { id: row.requestId }),
      };
    case "agreement":
      return {
        title: text("start.row.agreement", { name: row.name }),
        facts: [],
        action: text("start.action.answer"),
        to: href("networkPerson", { id: row.connectionId }),
      };
    case "holdExpiring":
      return {
        title: text("start.row.hold", { name: row.name, date: formatShortDay(row.date) }),
        tip: text("start.row.hold.tip", { name: row.name }),
        facts: [
          text("start.row.hold.left", { when: whenText(text, today, row.date) }),
          row.days.length > NAMED_DAYS
            ? text("start.row.hold.many", { count: row.days.length })
            : text("start.row.hold.days", { days: formatList(row.days.map(formatShortDay)) }),
          row.projectName,
        ],
        action: text("start.action.plan"),
        to: team(row.projectId),
      };
    case "certificate":
      return {
        title: text("start.row.certificate", { certificate: row.certificate, name: row.name, date: formatShortDay(row.date) }),
        facts: [row.projectName, first(row.startsOn)],
        action: text("start.action.view"),
        to: href("projectDossiers", { id: row.projectId }),
      };
    case "intake":
      return {
        title: text("start.row.intake", { name: row.name, date: formatShortDay(row.date) }),
        facts: [row.projectName, first(row.startsOn)],
        action: text("start.action.view"),
        to: href("projectDossiers", { id: row.projectId }),
      };
    case "abroad":
      return {
        title: text("start.row.abroad", { item: row.item, name: row.name, date: formatShortDay(row.date) }),
        facts: [row.projectName, first(row.startsOn)],
        action: text("start.action.view"),
        to: `${href("projectDossiers", { id: row.projectId })}#buitenland`,
      };
    case "waitDocs":
      return {
        title: text("start.row.waitDocs", { name: row.name, missing: row.missing, count: row.total }),
        facts: deadline(row.startsOn, row.projectName),
        action: text("start.action.view"),
        to: href("projectDossiers", { id: row.projectId }),
      };
    case "noSignature":
      return {
        title: text("start.row.noSignature", { name: row.name, date: formatShortDay(dayOf(new Date(row.since))) }),
        facts: [row.document, row.projectName],
        action: text("start.action.view"),
        // A standing agreement has no project: then the document itself. Herinner is on both pages.
        to: row.projectId ? `${href("projectDossiers", { id: row.projectId })}#documenten` : href("signingDocument", { id: row.requestId }),
      };
    case "askNoAnswer": {
      const asked = row.people + row.suppliers;
      const title =
        row.suppliers === 0
          ? text("start.row.asked", { projectName: row.projectName, count: row.people })
          : row.people === 0
            ? text("start.row.asked.suppliers", { projectName: row.projectName, count: row.suppliers })
            : text("start.row.asked.mixed", {
                projectName: row.projectName,
                people: text("start.row.asked.people", { count: row.people }),
                suppliers: text("start.row.asked.supplierCount", { count: row.suppliers }),
              });
      return {
        title,
        facts: [
          row.waiting === asked ? text("start.row.asked.none") : text("start.row.asked.some", { count: row.waiting }),
          text("start.row.asked.open", { count: row.open }),
          first(row.startsOn),
        ],
        action: text("start.action.ask"),
        to: href("projectAsk", { id: row.projectId }),
      };
    }
  }
}

export function StartRow({ row, group, today }: { row: Row; group: StartGroup; today: string }) {
  const text = useText();
  const view = rowView(text, row, today);
  const facts = view.facts.filter(Boolean);
  return (
    <li data-start-row={row.kind} className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-border-subtle px-4 py-3 last:border-b-0">
      <div className="min-w-0 flex-[1_1_100%] sm:flex-1">
        <p className="m-0 text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">
          {view.title}
          {view.tip && (
            <span className="ml-1.5 inline-flex align-middle">
              <HelpTip text={view.tip} article="vast-tot" />
            </span>
          )}
        </p>
        {facts.length > 0 && (
          <p className="m-0 mt-0.5 text-[13px] leading-[18px] text-text-secondary [overflow-wrap:anywhere]">
            {facts.map((fact, i) => (
              // A fact goes to the next line as a whole, so a day never breaks in two.
              <Fragment key={i}>
                {i > 0 && " · "}
                <span className="inline-block">{fact}</span>
              </Fragment>
            ))}
          </p>
        )}
      </div>
      <span data-tag={group}>
        <Pill tone={group === "exp" || group === "other" ? "neutral" : "brand"}>{text(`start.tag.${group}` as const)}</Pill>
      </span>
      <span className="ml-auto grid min-w-[118px] sm:ml-0">
        {view.to === null && row.kind === "complete" ? (
          <StartDossier bookingId={row.bookingId} label={view.action} />
        ) : (
          <Button size="sm" href={view.to ?? undefined}>
            {view.action}
          </Button>
        )}
      </span>
    </li>
  );
}

/** Afronden of a job without a dossier: it is started first (useOpenDossier), then E9 opens. */
function StartDossier({ bookingId, label }: { bookingId: string; label: string }) {
  const open = useOpenDossier();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size="sm"
      loading={busy}
      onClick={() => {
        setBusy(true);
        void open(bookingId, "complete").finally(() => setBusy(false));
      }}
    >
      {label}
    </Button>
  );
}
