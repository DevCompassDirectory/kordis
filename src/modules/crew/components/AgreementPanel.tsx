// An agreement with a crew supplier (J10 5): what it holds, at whom the proposal lies, who proposed what and when,
// and the earlier agreements. The buttons follow from the side of the reader and the turn (mayAnswer): Bevestigen,
// Tegenvoorstel and Afwijzen for the side that did not make the newest proposal; Vervangen for the company and
// Beeindigen for both once it is confirmed. A SidePanel over the list (redesign rule 7), with the buttons in its foot:
// what ends or declines on the left, what goes on on the right. Kept in the address (?afspraak=). Never in a row
// or a notification. Loading, failing and loaded are one and the same panel (Frame): it opens once, at its own
// width, and only its content and its foot change.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import "~/core/i18n/crew";
import {
  addDays,
  formatDay,
  formatMomentDate,
  formatTime,
  today,
} from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Attribution } from "~/core/patterns";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import {
  Button,
  ConfirmDialog,
  ErrorState,
  InlineNotice,
  Modal,
  SidePanel,
  Skeleton,
  useToast,
} from "~/core/ui";
import {
  type AgreementDetail,
  crewFailure,
  crewKeys,
  fetchAgreementDetail,
  mayAnswer,
  proposeCrewAgreement,
  respondToCrewAgreement,
} from "~/modules/crew/crewAgreements";
import {
  type CrewDraft,
  draftFromProposal,
  draftToInput,
} from "~/modules/crew/crewAgreementSchema";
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
  /** The name of the other side from the list, for the title while the panel loads. */
  name?: string | null;
}

export function AgreementPanel({
  agreementId,
  orgId,
  open,
  onOpen,
  onClose,
  onChanged,
  name,
}: AgreementPanelProps) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const detail = useQuery({
    queryKey: crewKeys.detail(agreementId),
    queryFn: () => fetchAgreementDetail(agreementId),
  });
  const a = detail.data;
  const hiring = a?.side === "hiring_org";
  const roles = useQuery({
    queryKey: ["workRoles", orgId],
    queryFn: () => fetchWorkRoles(orgId),
    enabled: hiring,
  });
  const [mode, setMode] = useState<"counter" | "replace" | null>(null);
  const [asking, setAsking] = useState<"confirm" | "decline" | "end" | null>(
    null,
  );
  const day = today();

  const waitingTitle = name
    ? text("crewAgreements.panel.title", { name })
    : text("crewAgreements.title");
  if (!a) {
    return (
      <Frame title={waitingTitle} onClose={onClose}>
        {detail.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void detail.refetch()}
          />
        ) : (
          <div aria-hidden="true" className="flex flex-col gap-3 pt-2">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        )}
      </Frame>
    );
  }

  const changed = () => {
    void queryClient.invalidateQueries({
      queryKey: crewKeys.detail(agreementId),
    });
    onChanged();
  };
  const fail = (error: Parameters<typeof crewFailure>[0]) => {
    const key = crewFailure(error);
    if (key === "crewAgreements.turn") changed();
    return text(key);
  };
  const names = new Map<string, string>([
    ...(roles.data ?? []).map((r) => [r.id, r.name] as const),
    ...a.rates.map((r) => [r.workRoleId, r.name] as const),
  ]);
  const roleName = (id: string) =>
    names.get(id) ?? text("crewAgreements.rates.role");
  const newest = a.proposals.at(-1);
  const previous = a.proposals.at(-2);
  const answer = mayAnswer(a);
  const active = a.connectionState === "active";
  const confirmed = a.state === "confirmed";
  const expired = confirmed && a.lastDay < day;
  const ending = confirmed && !expired && a.lastDay <= addDays(day, 30);
  const holds = confirmed && !expired && a.endedFrom === null;
  const replaced = a.supersedesId
    ? a.earlier.find((e) => e.id === a.supersedesId)
    : undefined;
  // A replacement starts after the agreement it replaces (propose_crew_agreement), a counter to one too.
  const laterThan = (start: string | undefined, min: string) =>
    start && addDays(start, 1) > min ? addDays(start, 1) : min;
  const formRoles: FormRole[] = hiring
    ? [
        ...(roles.data ?? []).map((r) => ({
          id: r.id,
          name: r.name,
          certificates: r.certificates,
        })),
        ...a.rates
          .filter((r) => !(roles.data ?? []).some((x) => x.id === r.workRoleId))
          .map((r) => ({
            id: r.workRoleId,
            name: r.name,
            certificates: r.certificates,
            archived: r.archived,
          })),
      ]
    : a.rates.map((r) => ({
        id: r.workRoleId,
        name: r.name,
        certificates: r.certificates,
        archived: r.archived,
      }));

  async function propose(draft: CrewDraft): Promise<string | null> {
    const counter = mode === "counter";
    const result = await proposeCrewAgreement({
      ...(counter
        ? { agreementId: a!.id }
        : { connectionId: a!.connectionId, supersedesId: a!.id }),
      ...draftToInput(draft),
    });
    if (!result.ok) return fail(result.error);
    toast.confirm(
      text(
        counter ? "crewAgreements.counter.done" : "crewAgreements.proposed",
        { name: a!.otherName },
      ),
    );
    setMode(null);
    if (!counter && result.data.agreementId) onOpen(result.data.agreementId);
    changed();
    return null;
  }

  // The foot: answering a proposal, or replacing and ending one that holds. In the order of the page what goes on
  // comes first, so opening the panel never puts the focus on declining or ending. Declining and ending stand on the
  // left on a wider screen; on a phone the buttons stand under each other at full width, what goes on first and
  // what ends last (redesign rule 12).
  const apart = "max-sm:order-last max-sm:w-full sm:order-first sm:mr-auto";
  const full = "max-sm:w-full";
  const footer = answer ? (
    <>
      <Button
        variant="primary"
        className={`${full} sm:order-last`}
        onClick={() => setAsking("confirm")}
      >
        {text("crewAgreements.confirm")}
      </Button>
      <Button className={full} onClick={() => setMode("counter")}>
        {text("crewAgreements.counter")}
      </Button>
      <span className={apart}>
        <Button
          variant="ghost"
          className={full}
          onClick={() => setAsking("decline")}
        >
          {text("crewAgreements.decline")}
        </Button>
      </span>
    </>
  ) : holds && active ? (
    <>
      {hiring && open && (
        <Button className={full} onClick={() => setMode("replace")}>
          {text("crewAgreements.replace")}
        </Button>
      )}
      <span className={apart}>
        <Button
          variant="ghost"
          className={full}
          onClick={() => setAsking("end")}
        >
          {text("crewAgreements.end")}
        </Button>
      </span>
    </>
  ) : undefined;

  return (
    <Frame
      id={a.id}
      state={a.state}
      title={text("crewAgreements.panel.title", { name: a.otherName })}
      onClose={onClose}
      footer={footer}
      after={
        <>
          <Modal
            open={mode !== null}
            onClose={() => setMode(null)}
            wide
            title={
              mode === "counter"
                ? text("crewAgreements.counter.title", { name: a.otherName })
                : text("crewAgreements.replace.title", { name: a.otherName })
            }
          >
            {mode === "replace" && (
              <section className="mb-5 flex flex-col gap-3 rounded-md border border-border-subtle bg-surface-sunken p-4">
                <h3 className="m-0 text-[14px] leading-5 font-semibold">
                  {text("crewAgreements.replace.current")}
                </h3>
                <AgreementTerms agreement={a} />
              </section>
            )}
            {mode !== null && (
              <CrewAgreementForm
                key={mode}
                mode={mode}
                otherName={a.otherName}
                roles={formRoles}
                start={
                  mode === "counter" && newest
                    ? draftFromProposal(newest.terms)
                    : undefined
                }
                minFrom={laterThan(
                  mode === "replace" ? a.validFrom : replaced?.validFrom,
                  day,
                )}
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
                <p className="m-0">
                  {text("crewAgreements.confirm.body", {
                    from: formatDay(a.validFrom),
                    to: formatDay(a.validUntil),
                  })}
                </p>
                {a.supersedesId && (
                  <p className="m-0">
                    {text("crewAgreements.confirm.replaces", {
                      date: formatDay(addDays(a.validFrom, -1)),
                    })}
                  </p>
                )}
                <p className="m-0 text-[13px] text-text-muted">
                  {text("crewAgreements.noDocument")}
                </p>
              </div>
            }
            confirmVerb={text("crewAgreements.confirm.confirm")}
            onConfirm={async () => {
              const result = await respondToCrewAgreement(a.id, true);
              setAsking(null);
              if (!result.ok) return toast.problem(fail(result.error));
              toast.confirm(
                text("crewAgreements.confirmed", { name: a.otherName }),
              );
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
          <EndAgreementDialog
            agreement={a}
            open={asking === "end"}
            onClose={() => setAsking(null)}
            onEnded={changed}
          />
        </>
      }
    >
      <div className="flex flex-col gap-6 pt-2">
        {replaced && (
          <p className="m-0 text-[13px] leading-5 text-text-muted">
            {text("crewAgreements.replaces", {
              from: formatDay(replaced.validFrom),
              to: formatDay(replaced.lastDay),
            })}
          </p>
        )}

        {a.state === "proposed" && newest && (
          <div data-proposal={newest.id} className="flex flex-col gap-1">
            <p className="m-0 text-[14px] leading-[22px] font-medium text-text-primary">
              {answer
                ? text("crewAgreements.ball.you", {
                    date: formatMomentDate(newest.at),
                  })
                : text("crewAgreements.ball.other", {
                    name: a.otherName,
                    date: formatMomentDate(newest.at),
                  })}
            </p>
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("crewAgreements.proposal.title", { name: newest.byName })}
            </p>
            {previous && (
              <div className="pt-2">
                <ProposalChanges
                  before={previous.terms}
                  after={newest.terms}
                  roleName={roleName}
                />
              </div>
            )}
          </div>
        )}

        {ending && (
          <InlineNotice
            title={
              hiring
                ? text("crewAgreements.ending", {
                    date: formatDay(a.lastDay),
                  })
                : text("crewAgreements.ending.supplier", {
                    date: formatDay(a.lastDay),
                    name: a.otherName,
                  })
            }
          />
        )}
        {expired && (
          <InlineNotice
            title={text("crewAgreements.expired", {
              date: formatDay(a.lastDay),
            })}
          />
        )}

        <div className="text-text-primary">
          <AgreementTerms agreement={a} />
        </div>

        {a.state === "proposed" && (
          <p className="m-0 text-[13px] leading-5 text-text-muted">
            {text("crewAgreements.noDocument")}
          </p>
        )}
        {confirmed && (
          <div className="flex flex-col gap-1">
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("crewAgreements.confirmed.note")}
            </p>
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("crewAgreements.requests.note")}
            </p>
          </div>
        )}

        <History agreement={a} />

        {a.earlier.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="m-0 text-[14px] leading-5 font-semibold text-text-primary">
              {text("crewAgreements.earlier.title", { name: a.otherName })}
            </h3>
            <ul className="m-0 flex list-none flex-col items-start gap-1 p-0">
              {a.earlier.map((e) => (
                <li key={e.id}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpen(e.id)}
                  >
                    {text("common.period", {
                      from: formatDay(e.validFrom),
                      to: formatDay(e.lastDay),
                    })}
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Frame>
  );
}

/**
 * The panel itself, the same for loading, failing and loaded: one SidePanel at its own width in one wrapper, so it
 * opens once and does not grow or open again when the agreement is in. The wrapper says which agreement it shows
 * once it is there; the dialog is not moved elsewhere in the page, so it holds the title, the content and the foot.
 */
function Frame({
  id,
  state,
  title,
  onClose,
  footer,
  after,
  children,
}: {
  id?: string;
  state?: string;
  title: string;
  onClose: () => void;
  footer?: ReactNode;
  /** The dialogs that open from the panel. */
  after?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div data-agreement-panel={id} data-state={state} className="contents">
      <SidePanel open onClose={onClose} wide title={title} footer={footer}>
        {children}
      </SidePanel>
      {after}
    </div>
  );
}

/** Who proposed what and when, who confirmed, declined or ended it (J10 5, the audit has the same). */
function History({ agreement: a }: { agreement: AgreementDetail }) {
  const text = useText();
  return (
    <section
      data-agreement-history=""
      className="flex flex-col gap-2 border-t border-border-subtle pt-4"
    >
      <h3 className="m-0 text-[14px] leading-5 font-semibold text-text-primary">
        {text("crewAgreements.history.title")}
      </h3>
      {a.proposals.map((p) => (
        <Attribution
          key={p.id}
          verb="proposed"
          by={{ name: p.byName }}
          at={p.at}
        />
      ))}
      {a.confirmedAt && a.confirmedByName && (
        <Attribution
          verb="confirmed"
          by={{ name: a.confirmedByName }}
          at={a.confirmedAt}
        />
      )}
      {a.state === "declined" && a.answeredAt && (
        <p className="m-0 text-[12px] leading-4 text-text-muted">
          {text("crewAgreements.history.declined", {
            name: a.answeredByName ?? "",
            date: formatMomentDate(a.answeredAt),
            time: formatTime(a.answeredAt),
          })}
        </p>
      )}
      {a.endedAt && a.endedFrom && (
        <p className="m-0 text-[12px] leading-4 text-text-muted">
          {text("crewAgreements.history.ended", {
            name: a.endedByName ?? "",
            date: formatMomentDate(a.endedAt),
            time: formatTime(a.endedAt),
            from: formatDay(a.endedFrom),
          })}
        </p>
      )}
    </section>
  );
}
