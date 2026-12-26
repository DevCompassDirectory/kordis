// An agreement with a crew supplier (J10 5): what it holds, at whom the proposal lies, who proposed what and when,
// and the earlier agreements. The buttons follow from the side of the reader and the turn (mayAnswer): Bevestigen,
// Tegenvoorstel and Afwijzen for the side that did not make the newest proposal; Vervangen for the company and
// Beeindigen for both once it is confirmed. Kept in the address (?afspraak=). Never in a row or a notification.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/crew";
import { addDays, formatDay, formatMomentDate, formatTime, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Attribution } from "~/core/patterns";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import { Button, Card, ConfirmDialog, ErrorState, InlineNotice, Modal, Skeleton, useToast } from "~/core/ui";
import { type AgreementDetail, crewFailure, crewKeys, fetchAgreementDetail, mayAnswer, proposeCrewAgreement, respondToCrewAgreement } from "~/modules/crew/crewAgreements";
import { type CrewDraft, draftFromProposal, draftToInput } from "~/modules/crew/crewAgreementSchema";
import { AgreementTerms } from "./AgreementTerms";
import { CrewAgreementForm, type FormRole } from "./CrewAgreementForm";
import { EndAgreementDialog } from "./EndAgreementDialog";
import { ProposalChanges } from "./ProposalChanges";

export interface AgreementPanelProps {
  agreementId: string;
  /** The business you work for: on the side of the company its roles are those of Onze rollen. */
  orgId: string;
  /** Something new can be made: off after cancelling (crewAgreements.closed). */
  open: boolean;
  onOpen: (agreementId: string) => void;
  onClose: () => void;
  onChanged: () => void;
}

export function AgreementPanel({ agreementId, orgId, open, onOpen, onClose, onChanged }: AgreementPanelProps) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const detail = useQuery({ queryKey: crewKeys.detail(agreementId), queryFn: () => fetchAgreementDetail(agreementId) });
  const a = detail.data;
  const hiring = a?.side === "hiring_org";
  const roles = useQuery({ queryKey: ["workRoles", orgId], queryFn: () => fetchWorkRoles(orgId), enabled: hiring });
  const [mode, setMode] = useState<"counter" | "replace" | null>(null);
  const [asking, setAsking] = useState<"confirm" | "decline" | "end" | null>(null);
  const day = today();

  const close = (
    <Button variant="ghost" onClick={onClose}>
      {text("common.close")}
    </Button>
  );
  if (detail.isError) {
    return (
      <Card title={text("crewAgreements.title")} action={close}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void detail.refetch()} />
      </Card>
    );
  }
  if (!a) {
    return (
      <Card title={text("crewAgreements.title")} action={close}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </Card>
    );
  }

  const changed = () => {
    void queryClient.invalidateQueries({ queryKey: crewKeys.detail(agreementId) });
    onChanged();
  };
  const fail = (error: Parameters<typeof crewFailure>[0]) => {
    const key = crewFailure(error);
    if (key === "crewAgreements.turn") changed();
    return text(key);
  };
  const names = new Map<string, string>([...(roles.data ?? []).map((r) => [r.id, r.name] as const), ...a.rates.map((r) => [r.workRoleId, r.name] as const)]);
  const roleName = (id: string) => names.get(id) ?? text("crewAgreements.rates.role");
  const newest = a.proposals.at(-1);
  const previous = a.proposals.at(-2);
  const answer = mayAnswer(a);
  const active = a.connectionState === "active";
  const confirmed = a.state === "confirmed";
  const expired = confirmed && a.lastDay < day;
  const ending = confirmed && !expired && a.lastDay <= addDays(day, 30);
  const holds = confirmed && !expired && a.endedFrom === null;
  const replaced = a.supersedesId ? a.earlier.find((e) => e.id === a.supersedesId) : undefined;
  // A replacement starts after the agreement it replaces (propose_crew_agreement), a counter to one too.
  const laterThan = (start: string | undefined, min: string) => (start && addDays(start, 1) > min ? addDays(start, 1) : min);
  const formRoles: FormRole[] = hiring
    ? [
        ...(roles.data ?? []).map((r) => ({ id: r.id, name: r.name, certificates: r.certificates })),
        ...a.rates.filter((r) => !(roles.data ?? []).some((x) => x.id === r.workRoleId)).map((r) => ({ id: r.workRoleId, name: r.name, certificates: r.certificates, archived: r.archived })),
      ]
    : a.rates.map((r) => ({ id: r.workRoleId, name: r.name, certificates: r.certificates, archived: r.archived }));

  async function propose(draft: CrewDraft): Promise<string | null> {
    const counter = mode === "counter";
    const result = await proposeCrewAgreement({
      ...(counter ? { agreementId: a!.id } : { connectionId: a!.connectionId, supersedesId: a!.id }),
      ...draftToInput(draft),
    });
    if (!result.ok) return fail(result.error);
    toast.confirm(text(counter ? "crewAgreements.counter.done" : "crewAgreements.proposed", { name: a!.otherName }));
    setMode(null);
    if (!counter && result.data.agreementId) onOpen(result.data.agreementId);
    changed();
    return null;
  }

  return (
    <aside data-agreement-panel={a.id} data-state={a.state} aria-label={text("crewAgreements.panel.title", { name: a.otherName })} className="lg:sticky lg:top-4 lg:self-start">
      <Card title={text("crewAgreements.panel.title", { name: a.otherName })} action={close}>
        <div className="flex flex-col gap-6">
          {replaced && <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewAgreements.replaces", { from: formatDay(replaced.validFrom), to: formatDay(replaced.lastDay) })}</p>}

          {a.state === "proposed" && newest && (
            <div data-proposal={newest.id} className="flex flex-col gap-3">
              <p className="m-0 text-[14px] font-medium">
                {answer ? text("crewAgreements.ball.you", { date: formatMomentDate(newest.at) }) : text("crewAgreements.ball.other", { name: a.otherName, date: formatMomentDate(newest.at) })}
              </p>
              <p className="m-0 text-[13px] text-text-muted">{text("crewAgreements.proposal.title", { name: newest.byName })}</p>
              {previous && <ProposalChanges before={previous.terms} after={newest.terms} roleName={roleName} />}
            </div>
          )}

          {ending && <InlineNotice title={hiring ? text("crewAgreements.ending", { date: formatDay(a.lastDay) }) : text("crewAgreements.ending.supplier", { date: formatDay(a.lastDay), name: a.otherName })} />}
          {expired && <InlineNotice title={text("crewAgreements.expired", { date: formatDay(a.lastDay) })} />}

          <AgreementTerms agreement={a} />

          {a.state === "proposed" && <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewAgreements.noDocument")}</p>}
          {confirmed && (
            <div className="flex flex-col gap-1">
              <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewAgreements.confirmed.note")}</p>
              <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewAgreements.requests.note")}</p>
            </div>
          )}

          {answer && (
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => setAsking("confirm")}>
                {text("crewAgreements.confirm")}
              </Button>
              <Button onClick={() => setMode("counter")}>{text("crewAgreements.counter")}</Button>
              <Button variant="ghost" onClick={() => setAsking("decline")}>
                {text("crewAgreements.decline")}
              </Button>
            </div>
          )}
          {holds && active && (
            <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
              {hiring && open && <Button onClick={() => setMode("replace")}>{text("crewAgreements.replace")}</Button>}
              <Button variant="ghost" onClick={() => setAsking("end")}>
                {text("crewAgreements.end")}
              </Button>
            </div>
          )}

          <History agreement={a} />

          {a.earlier.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="m-0 text-[15px] font-semibold">{text("crewAgreements.earlier.title", { name: a.otherName })}</h3>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {a.earlier.map((e) => (
                  <li key={e.id}>
                    <Button variant="ghost" onClick={() => onOpen(e.id)}>
                      {text("common.period", { from: formatDay(e.validFrom), to: formatDay(e.lastDay) })}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Card>

      <Modal open={mode !== null} onClose={() => setMode(null)} wide title={mode === "counter" ? text("crewAgreements.counter.title", { name: a.otherName }) : text("crewAgreements.replace.title", { name: a.otherName })}>
        {mode === "replace" && (
          <section className="mb-5 flex flex-col gap-3 rounded-md border border-border-subtle bg-surface-sunken p-4">
            <h3 className="m-0 text-[15px] font-semibold">{text("crewAgreements.replace.current")}</h3>
            <AgreementTerms agreement={a} />
          </section>
        )}
        {mode !== null && (
          <CrewAgreementForm
            key={mode}
            mode={mode}
            otherName={a.otherName}
            roles={formRoles}
            start={mode === "counter" && newest ? draftFromProposal(newest.terms) : undefined}
            minFrom={laterThan(mode === "replace" ? a.validFrom : replaced?.validFrom, day)}
            onCancel={() => setMode(null)}
            onSubmit={propose}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={asking === "confirm"}
        onClose={() => setAsking(null)}
        title={text("crewAgreements.confirm.title", { name: a.otherName })}
        body={
          <div className="flex flex-col gap-2">
            <p className="m-0">{text("crewAgreements.confirm.body", { from: formatDay(a.validFrom), to: formatDay(a.validUntil) })}</p>
            {a.supersedesId && <p className="m-0">{text("crewAgreements.confirm.replaces", { date: formatDay(addDays(a.validFrom, -1)) })}</p>}
            <p className="m-0 text-[13px] text-text-muted">{text("crewAgreements.noDocument")}</p>
          </div>
        }
        confirmVerb={text("crewAgreements.confirm.confirm")}
        onConfirm={async () => {
          const result = await respondToCrewAgreement(a.id, true);
          setAsking(null);
          if (!result.ok) return toast.problem(fail(result.error));
          toast.confirm(text("crewAgreements.confirmed", { name: a.otherName }));
          changed();
        }}
      />
      <ConfirmDialog
        open={asking === "decline"}
        onClose={() => setAsking(null)}
        title={text("crewAgreements.decline.title", { name: a.otherName })}
        body={text("crewAgreements.decline.body")}
        confirmVerb={text("crewAgreements.decline.confirm")}
        variant="danger"
        onConfirm={async () => {
          const result = await respondToCrewAgreement(a.id, false);
          setAsking(null);
          if (!result.ok) return toast.problem(fail(result.error));
          toast.confirm(text("crewAgreements.declined"));
          changed();
        }}
      />
      <EndAgreementDialog agreement={a} open={asking === "end"} onClose={() => setAsking(null)} onEnded={changed} />
    </aside>
  );
}

/** Who proposed what and when, who confirmed, declined or ended it (J10 5, the audit has the same). */
function History({ agreement: a }: { agreement: AgreementDetail }) {
  const text = useText();
  return (
    <section data-agreement-history="" className="flex flex-col gap-2">
      <h3 className="m-0 text-[15px] font-semibold">{text("crewAgreements.history.title")}</h3>
      {a.proposals.map((p) => (
        <Attribution key={p.id} verb="proposed" by={{ name: p.byName }} at={p.at} />
      ))}
      {a.confirmedAt && a.confirmedByName && <Attribution verb="confirmed" by={{ name: a.confirmedByName }} at={a.confirmedAt} />}
      {a.state === "declined" && a.answeredAt && (
        <p className="m-0 text-[12px] leading-4 text-text-muted">
          {text("crewAgreements.history.declined", { name: a.answeredByName ?? "", date: formatMomentDate(a.answeredAt), time: formatTime(a.answeredAt) })}
        </p>
      )}
      {a.endedAt && a.endedFrom && (
        <p className="m-0 text-[12px] leading-4 text-text-muted">
          {text("crewAgreements.history.ended", { name: a.endedByName ?? "", date: formatMomentDate(a.endedAt), time: formatTime(a.endedAt), from: formatDay(a.endedFrom) })}
        </p>
      )}
    </section>
  );
}
