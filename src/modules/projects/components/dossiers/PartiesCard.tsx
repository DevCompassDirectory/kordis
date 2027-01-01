// Per partij (E4.1, O.53a): a row per zzp'er with whom the company itself has a dossier, with Afspraken,
// Documenten and Zzp-vastlegging, and the one action that is now to be done. From 980 a table, below an
// accordion per party whose button never folds it open (the proef). Employees and crew stand in Inplannen.
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Accordion, AccordionItem, Button, Card, EmptyState, InfoTip, Pill, Table } from "~/core/ui";
import type { PeopleViewer } from "~/modules/projects/people";
import { isRound, type Party, type ReadyParty } from "~/modules/projects/parties";
import { type Cell, partyView, type PartyView } from "./partyView";

export interface PartiesCardProps {
  projectId: string;
  parties: Party[];
  viewer: PeopleViewer;
  busy: string | null;
  onAction: (party: Party, kind: NonNullable<PartyView["action"]>["kind"]) => void;
  /** Who said yes and stands on no place yet: Klaarzetten (O.53b). Empty for a project lead. */
  ready?: ReadyParty[];
  onPrepare?: (ready: ReadyParty) => void;
}

/** The line of a row to klaarzetten, over the three middle columns. */
function readyNote(text: ReturnType<typeof useText>, r: ReadyParty): string {
  if (r.preparedOn) return text("people.parties.ready.note.done", { name: r.name });
  if (r.mixed) return text("people.parties.ready.note.mixed", { name: r.name });
  if (r.openRole) return text("people.parties.ready.note.role", { role: r.openRole.name });
  return text(r.termsPending ? "people.parties.ready.note.terms" : "people.parties.ready.note", { name: r.name });
}

function CellView({ cell }: { cell: Cell }) {
  return (
    <span className="flex min-w-0 flex-col items-start gap-1">
      <Pill tone={cell.done ? "brand" : "neutral"}>{cell.pill}</Pill>
      {cell.line && <span className="text-[12.5px] leading-[18px] text-text-secondary">{cell.line}</span>}
    </span>
  );
}

export function PartiesCard({ projectId, parties, viewer, busy, onAction, ready = [], onPrepare }: PartiesCardProps) {
  const text = useText();
  const readyAction = (r: ReadyParty): ReactNode => {
    if (r.preparedOn) return <Pill tone="neutral">{text("people.parties.ready.prepared")}</Pill>;
    if (r.mixed) return null;
    if (r.openRole)
      return (
        <Button size="sm" variant="secondary" href={href("projectRole", { id: projectId, roleId: r.openRole.id })}>
          {text("people.parties.ready.role")}
        </Button>
      );
    return (
      <Button size="sm" variant="secondary" loading={busy === r.recipientId} onClick={() => onPrepare?.(r)}>
        {text("people.parties.ready.action")}
      </Button>
    );
  };
  const readyWho = (r: ReadyParty) => (
    <span className="flex flex-col">
      <span className="text-[14px] leading-[21px] font-[550]">{r.name}</span>
      <span className="text-[12.5px] leading-[18px] text-text-secondary">{text("people.parties.ready.sub")}</span>
    </span>
  );
  const views = parties.map((party) => ({ party, view: partyView(text, party, viewer) }));
  const button = (party: Party, view: PartyView): ReactNode =>
    view.action && (
      <Button
        size="sm"
        variant={view.action.primary ? "primary" : "secondary"}
        loading={busy === party.bookingId}
        onClick={() => view.action && onAction(party, view.action.kind)}
      >
        {view.action.label}
      </Button>
    );
  const team = href("projectTeam", { id: projectId });
  return (
    <Card
      title={text("people.parties.title")}
      count={text("people.parties.sub")}
      as="h2"
      region
      flush
      action={
        parties.length > 0 ? (
          <span data-parties-count="" className="text-[13px] leading-5 text-text-secondary tabular-nums">
            {text("people.parties.count", { round: parties.filter(isRound).length, total: parties.length })}
          </span>
        ) : undefined
      }
      footer={
        <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] leading-5 text-text-secondary">
          {text("people.parties.footer")}
          <Button variant="ghost" size="sm" href={team}>
            {text("people.notHere.link")}
          </Button>
        </p>
      }
    >
      {parties.length === 0 && ready.length === 0 ? (
        <EmptyState
          title={text("people.parties.empty.title")}
          body={text("people.parties.empty.body")}
          action={
            <Button variant="secondary" href={href("projectAsk", { id: projectId })}>
              {text("people.parties.empty.action")}
            </Button>
          }
        />
      ) : (
        <>
          <div data-parties-table="" className="hidden min-[980px]:block">
            <Table
              label={text("people.parties.title")}
              columns={[
                { label: text("people.parties.col.who") },
                { label: text("people.parties.col.terms"), tip: <InfoTip text={text("people.parties.col.terms.tip")} /> },
                { label: text("people.parties.col.documents"), tip: <InfoTip text={text("people.parties.col.documents.tip")} /> },
                { label: text("people.parties.col.file"), tip: <InfoTip text={text("people.parties.col.file.tip")} /> },
                { action: true },
              ]}
              rows={views.map(({ party, view }) => ({
                key: party.bookingId,
                cells: [
                  <span key="who" className="flex flex-col">
                    <span className="text-[14px] leading-[21px] font-[550]">{party.name}</span>
                    <span className="text-[12.5px] leading-[18px] text-text-secondary">{view.sub}</span>
                  </span>,
                  <CellView key="terms" cell={view.terms} />,
                  <CellView key="documents" cell={view.documents} />,
                  <CellView key="file" cell={view.file} />,
                  button(party, view),
                ],
              })).concat(
                ready.map((r) => ({
                  key: `ready-${r.recipientId}`,
                  spans: [1, 3, 1],
                  cells: [
                    readyWho(r),
                    <span key="note" data-ready-note="" className="block text-[13px] leading-5 text-text-secondary">
                      {readyNote(text, r)}
                    </span>,
                    readyAction(r),
                  ],
                })),
              )}
            />
          </div>
          <div data-parties-accordion="" className="min-[980px]:hidden">
            <Accordion bare>
              {views.map(({ party, view }) => (
                <AccordionItem key={party.bookingId} title={party.name} meta={view.sub} aside={button(party, view)} asideInline>
                  <dl className="m-0 grid grid-cols-1 gap-x-3 gap-y-2.5 min-[420px]:grid-cols-[120px_minmax(0,1fr)]">
                    {(
                      [
                        ["terms", view.terms],
                        ["documents", view.documents],
                        ["file", view.file],
                      ] as const
                    ).map(([key, cell]) => (
                      <div key={key} className="contents">
                        <dt className="text-[13px] leading-[22px] text-text-secondary">{text(`people.parties.col.${key}`)}</dt>
                        <dd className="m-0">
                          <CellView cell={cell} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </AccordionItem>
              ))}
              {ready.map((r) => (
                <AccordionItem
                  key={`ready-${r.recipientId}`}
                  title={r.name}
                  meta={text("people.parties.ready.sub")}
                  aside={readyAction(r)}
                  asideInline
                >
                  <p data-ready-note="" className="m-0 text-[13px] leading-5 text-text-secondary">
                    {readyNote(text, r)}
                  </p>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </>
      )}
    </Card>
  );
}
