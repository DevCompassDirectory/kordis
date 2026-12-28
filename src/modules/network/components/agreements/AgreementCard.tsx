// One standing agreement (E12 2 and 3, F9 4, ARCHITECTUUR 3.66) as an item of the accordion in Vaste afspraken
// (ARCHITECTUUR 3.102). Closed: its name, the day it starts and its state. Open: everything, with the signatures.
// While it is talked about, the open proposal shows what changed and at whom the ball lies; only the other side
// answers. Akkoord brings it to Wacht op handtekening; then the company puts it up for signing and both sign
// through G2 (ARCHITECTUUR 3.73). What asks for attention, a proposal or a signature, stands open.
import "~/core/i18n/signing";
import { useState } from "react";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { href } from "~/core/routing/paths";
import { useText } from "~/core/i18n/useText";
import { StatusChip, TermsChanges, TermsSummary } from "~/core/patterns";
import {
  AccordionItem,
  Button,
  ConfirmDialog,
  InlineNotice,
  useToast,
} from "~/core/ui";
import {
  type Agreement,
  endAgreement,
  prepareAgreementSignature,
  proposeTerms,
  respondToTerms,
  withdrawAgreementDocument,
} from "~/modules/network/agreements";
import { AgreementForm } from "./AgreementForm";
import { failureText } from "./failure";

export function AgreementItem({
  agreement: a,
  otherName,
  connectionId,
  roles,
  onChanged,
  active,
}: {
  agreement: Agreement;
  otherName: string;
  connectionId: string;
  /** The company side: its work roles, to change them with a counter or a new version. */
  roles?: Array<{ id: string; name: string }>;
  onChanged: () => void;
  /** Answering, replacing and ending only on a relation that is active. */
  active: boolean;
}) {
  const text = useText();
  const toast = useToast();
  const [mode, setMode] = useState<"view" | "counter" | "replace">("view");
  const [busy, setBusy] = useState<"accept" | "prepare" | null>(null);
  const [asking, setAsking] = useState<"decline" | "end" | "withdraw" | null>(
    null,
  );
  const p = a.proposal;
  const ended = a.state === "ended";

  async function accept() {
    if (!p) return;
    setBusy("accept");
    const result = await respondToTerms(p.id, "accept");
    setBusy(null);
    if (!result.ok) return toast.problem(failureText(result.error, text));
    toast.confirm(text("agreement.proposal.accepted"));
    onChanged();
  }

  async function prepare() {
    setBusy("prepare");
    const result = await prepareAgreementSignature(a.id);
    setBusy(null);
    if (!result.ok) return toast.problem(failureText(result.error, text));
    toast.confirm(text("agreement.sign.prepared"));
    onChanged();
  }

  const meta = [
    a.effectiveFrom
      ? `${text("agreement.effectiveFrom")} ${formatDay(a.effectiveFrom)}`
      : null,
    a.workRoles.length > 0
      ? text("agreement.roles.some", { roles: a.workRoles.map((r) => r.name).join(", ") })
      : text("agreement.roles.all"),
    a.supersedesName
      ? text("agreement.replaces", { name: a.supersedesName })
      : null,
    ended && a.endedAt
      ? text(
          a.endedReason === "declined"
            ? "agreement.declined.on"
            : "agreement.ended.on",
          { date: formatMomentDate(a.endedAt) },
        )
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  let content;
  if (mode !== "view") {
    const counter = mode === "counter";
    content = (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h4 className="m-0 text-[14px] leading-5 font-semibold">
            {counter
              ? text("agreement.counter.title", { name: otherName })
              : text("agreement.replace")}
          </h4>
          {!counter && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("agreement.replace.note")}
            </p>
          )}
        </div>
        <AgreementForm
          mode={counter ? "counter" : "new"}
          start={
            counter
              ? {
                  name: a.name,
                  effectiveFrom: a.effectiveFrom,
                  terms: p?.terms ?? a.terms ?? undefined,
                  workRoleIds: a.workRoles.map((r) => r.id),
                }
              : { name: a.name, terms: a.terms ?? undefined, workRoleIds: a.workRoles.map((r) => r.id) }
          }
          otherName={otherName}
          roles={roles}
          onCancel={() => setMode("view")}
          onSubmit={async (draft) => {
            const result = await proposeTerms(
              counter
                ? {
                    agreementId: a.id,
                    name: draft.name,
                    effectiveFrom: draft.effectiveFrom ?? undefined,
                    terms: draft.terms,
                    note: draft.note || undefined,
                    ...(roles ? { workRoleIds: draft.workRoleIds } : {}),
                  }
                : {
                    connectionId,
                    supersedesId: a.id,
                    ...(roles ? { workRoleIds: draft.workRoleIds } : {}),
                    name: draft.name,
                    effectiveFrom: draft.effectiveFrom ?? undefined,
                    terms: draft.terms,
                    note: draft.note || undefined,
                  },
            );
            if (!result.ok) return failureText(result.error, text);
            toast.confirm(text("agreement.proposed", { name: otherName }));
            setMode("view");
            onChanged();
            return null;
          }}
        />
      </div>
    );
  } else {
    content = (
      <div className="flex flex-col gap-4">
        {a.state === "proposed" && p && (
          <div data-proposal={p.id} className="flex flex-col gap-4">
            <p className="m-0 text-[14px] leading-[22px] font-medium">
              {p.mine
                ? text("agreement.ball.you", {
                    date: formatMomentDate(p.proposedAt),
                  })
                : text("agreement.ball.other", {
                    name: otherName,
                    date: formatMomentDate(p.proposedAt),
                  })}
            </p>
            {p.before ? (
              <>
                <TermsChanges
                  before={p.before}
                  after={p.terms}
                  proposedBy={{ name: p.proposedBy }}
                  proposedAt={p.proposedAt}
                  note={p.note}
                />
                <TermsSummary terms={p.terms} />
              </>
            ) : (
              <>
                <p className="m-0 text-[13px] leading-5 text-text-secondary">
                  {text("agreement.proposal.title", { name: p.proposedBy })}
                </p>
                <TermsSummary terms={p.terms} heading={false} />
                {p.note && (
                  <p className="m-0 text-[14px] leading-[22px] whitespace-pre-line text-text-secondary">
                    {p.note}
                  </p>
                )}
              </>
            )}
            {active && p.mine && (
              <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
                <Button
                  variant="secondary"
                  loading={busy === "accept"}
                  onClick={() => void accept()}
                >
                  {text("agreement.proposal.accept")}
                </Button>
                <Button variant="secondary" onClick={() => setMode("counter")}>
                  {text("agreement.proposal.counter")}
                </Button>
                <Button variant="ghost" onClick={() => setAsking("decline")}>
                  {text("agreement.proposal.decline")}
                </Button>
              </div>
            )}
          </div>
        )}

        {(a.state === "awaiting_signature" || a.state === "signed" || ended) &&
          a.terms && <TermsSummary terms={a.terms} heading={false} />}
        {a.state === "awaiting_signature" && (
          <AwaitingSignature
            agreement={a}
            active={active}
            busy={busy === "prepare"}
            onPrepare={() => void prepare()}
            onWithdraw={() => setAsking("withdraw")}
            otherName={otherName}
          />
        )}
        {a.state === "signed" && a.signedAt && (
          <div className="flex flex-col gap-0.5">
            <p className="m-0 text-[14px] leading-[22px]">
              {text("agreement.signed", { date: formatMomentDate(a.signedAt) })}
            </p>
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("agreement.signed.note")}
            </p>
          </div>
        )}

        {active && !ended && (
          <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
            {a.state === "signed" && (
              <Button variant="secondary" onClick={() => setMode("replace")}>
                {text("agreement.replace")}
              </Button>
            )}
            <Button variant="ghost" onClick={() => setAsking("end")}>
              {text("agreement.end")}
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <AccordionItem
      title={
        <span data-agreement={a.id} data-state={a.state}>
          {a.name}
        </span>
      }
      meta={meta || undefined}
      aside={
        <StatusChip
          status={{ kind: "standing_agreement", state: a.state }}
          emphasis={a.state === "signed" ? "solid" : "default"}
        />
      }
      defaultOpen={a.state === "proposed" || a.state === "awaiting_signature"}
    >
      <div className="pt-2">{content}</div>
      <ConfirmDialog
        open={asking === "end"}
        onClose={() => setAsking(null)}
        title={text("agreement.end.title", { name: a.name })}
        body={text("agreement.end.body")}
        confirmVerb={text("agreement.end")}
        variant="danger"
        onConfirm={async () => {
          const result = await endAgreement(a.id);
          setAsking(null);
          if (!result.ok) return toast.problem(failureText(result.error, text));
          toast.confirm(text("agreement.end.done"));
          onChanged();
        }}
      />
      <ConfirmDialog
        open={asking === "withdraw"}
        onClose={() => setAsking(null)}
        title={text("agreement.sign.withdraw")}
        body={text("agreement.sign.withdraw.body")}
        confirmVerb={text("agreement.sign.withdraw")}
        variant="danger"
        onConfirm={async () => {
          if (!a.signing) return;
          const result = await withdrawAgreementDocument(a.signing.documentId);
          setAsking(null);
          if (!result.ok) return toast.problem(failureText(result.error, text));
          toast.confirm(text("agreement.sign.withdrawn"));
          onChanged();
        }}
      />
      <ConfirmDialog
        open={asking === "decline"}
        onClose={() => setAsking(null)}
        title={text("agreement.decline.title", { name: p?.proposedBy ?? "" })}
        body={text("agreement.decline.body")}
        confirmVerb={text("agreement.proposal.decline")}
        variant="danger"
        onConfirm={async () => {
          if (!p) return;
          const result = await respondToTerms(p.id, "decline");
          setAsking(null);
          if (!result.ok) return toast.problem(failureText(result.error, text));
          toast.confirm(
            text("agreement.proposal.declined", { name: otherName }),
          );
          onChanged();
        }}
      />
    </AccordionItem>
  );
}

/**
 * Wacht op handtekening (E12 4): the company puts it up; then who signed and who not, Tekenen for your own
 * request, and Intrekken for the company while it waits.
 */
function AwaitingSignature({
  agreement: a,
  active,
  busy,
  onPrepare,
  onWithdraw,
  otherName,
}: {
  agreement: Agreement;
  active: boolean;
  busy: boolean;
  onPrepare: () => void;
  onWithdraw: () => void;
  otherName: string;
}) {
  const text = useText();
  const company = a.side === "hiring_org";
  const s = a.signing;
  if (!s) {
    return (
      <div data-agreement-sign="prepare">
        <InlineNotice
          title={text("agreement.proposal.accepted")}
          body={
            company
              ? undefined
              : text("agreement.sign.waitCompany", { orgName: otherName })
          }
          action={
            company && active ? (
              <Button
                variant="secondary"
                size="sm"
                loading={busy}
                onClick={onPrepare}
              >
                {text("agreement.sign.prepare")}
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }
  const signed = s.signers.filter((x) => x.signedAt).map((x) => x.name);
  const waiting = s.signers.filter((x) => !x.signedAt).map((x) => x.name);
  const mineOpen =
    s.myRequestId !== null &&
    s.signers.some((x) => x.requestId === s.myRequestId && !x.signedAt);
  return (
    <div
      data-agreement-sign="waiting"
      className="flex flex-col items-start gap-3"
    >
      <p className="m-0 text-[14px] leading-[22px]">
        {signed.length > 0
          ? text("agreement.sign.who", {
              signed: signed.join(", "),
              waiting: waiting.join(", "),
            })
          : text("signing.row.waitingOn", { name: waiting.join(", ") })}
      </p>
      {(mineOpen || (company && active)) && (
        <div className="flex flex-wrap gap-2">
          {mineOpen && (
            <Button
              variant="secondary"
              href={href("signingDocument", { id: s.myRequestId! })}
            >
              {text("agreement.sign.self")}
            </Button>
          )}
          {company && active && (
            <Button variant="ghost" onClick={onWithdraw}>
              {text("agreement.sign.withdraw")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
