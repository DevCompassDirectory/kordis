// One standing agreement (E12 4, F9 4, ARCHITECTUUR 3.66): its name, its state and the day it starts.
// While it is talked about, the open proposal shows what changed and at whom the ball lies; only the
// other side answers. Akkoord brings it to Wacht op handtekening; then the company puts it up for signing
// and both sign through G2 (ARCHITECTUUR 3.73).
import "~/core/i18n/signing";
import { useState } from "react";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { href } from "~/core/routing/paths";
import { useText } from "~/core/i18n/useText";
import { StatusChip, TermsChanges, TermsSummary } from "~/core/patterns";
import { Button, ConfirmDialog, Disclosure, InlineNotice, useToast } from "~/core/ui";
import { type Agreement, endAgreement, prepareAgreementSignature, proposeTerms, respondToTerms, withdrawAgreementDocument } from "~/modules/network/agreements";
import { AgreementForm } from "./AgreementForm";
import { failureText } from "./failure";

export function AgreementCard({
  agreement: a,
  otherName,
  connectionId,
  onChanged,
  active,
}: {
  agreement: Agreement;
  otherName: string;
  connectionId: string;
  onChanged: () => void;
  /** Answering, replacing and ending only on a relation that is active. */
  active: boolean;
}) {
  const text = useText();
  const toast = useToast();
  const [mode, setMode] = useState<"view" | "counter" | "replace">("view");
  const [busy, setBusy] = useState<"accept" | "prepare" | null>(null);
  const [asking, setAsking] = useState<"decline" | "end" | "withdraw" | null>(null);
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

  if (mode !== "view") {
    const counter = mode === "counter";
    return (
      <article data-agreement={a.id} className="flex flex-col gap-4 rounded-[10px] border border-border-subtle p-4">
        <h3 className="m-0 text-[16px] font-medium">{counter ? text("agreement.counter.title", { name: otherName }) : text("agreement.replace")}</h3>
        {!counter && <p className="m-0 text-[14px] text-text-secondary">{text("agreement.replace.note")}</p>}
        <AgreementForm
          mode={counter ? "counter" : "new"}
          start={counter ? { name: a.name, effectiveFrom: a.effectiveFrom, terms: p?.terms ?? a.terms ?? undefined } : { name: a.name, terms: a.terms ?? undefined }}
          otherName={otherName}
          onCancel={() => setMode("view")}
          onSubmit={async (draft) => {
            const result = await proposeTerms(
              counter
                ? { agreementId: a.id, name: draft.name, effectiveFrom: draft.effectiveFrom ?? undefined, terms: draft.terms, note: draft.note || undefined }
                : { connectionId, supersedesId: a.id, name: draft.name, effectiveFrom: draft.effectiveFrom ?? undefined, terms: draft.terms, note: draft.note || undefined },
            );
            if (!result.ok) return failureText(result.error, text);
            toast.confirm(text("agreement.proposed", { name: otherName }));
            setMode("view");
            onChanged();
            return null;
          }}
        />
      </article>
    );
  }

  return (
    <article data-agreement={a.id} data-state={a.state} className="flex flex-col gap-4 rounded-[10px] border border-border-subtle p-4">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="m-0 text-[16px] leading-6 font-medium">{a.name}</h3>
          <p className="m-0 text-[13px] leading-5 text-text-muted">
            {[
              a.effectiveFrom ? `${text("agreement.effectiveFrom")} ${formatDay(a.effectiveFrom)}` : null,
              a.supersedesName ? text("agreement.replaces", { name: a.supersedesName }) : null,
              ended && a.endedAt ? text(a.endedReason === "declined" ? "agreement.declined.on" : "agreement.ended.on", { date: formatMomentDate(a.endedAt) }) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <StatusChip status={{ kind: "standing_agreement", state: a.state }} emphasis={a.state === "signed" ? "solid" : "default"} />
      </header>

      {a.state === "proposed" && p && (
        <div data-proposal={p.id} className="flex flex-col gap-4">
          <p className="m-0 text-[14px] font-medium">
            {p.mine ? text("agreement.ball.you", { date: formatMomentDate(p.proposedAt) }) : text("agreement.ball.other", { name: otherName, date: formatMomentDate(p.proposedAt) })}
          </p>
          {p.before ? (
            <TermsChanges before={p.before} after={p.terms} proposedBy={{ name: p.proposedBy }} proposedAt={p.proposedAt} note={p.note} />
          ) : (
            <>
              <p className="m-0 text-[13px] text-text-muted">{text("agreement.proposal.title", { name: p.proposedBy })}</p>
              <TermsSummary terms={p.terms} />
              {p.note && <p className="m-0 whitespace-pre-line text-[14px] text-text-secondary">{p.note}</p>}
            </>
          )}
          {p.before && (
            <Disclosure summary={text("agreement.open")}>
              <div className="pt-3">
                <TermsSummary terms={p.terms} />
              </div>
            </Disclosure>
          )}
          {active && p.mine && (
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" loading={busy === "accept"} onClick={() => void accept()}>
                {text("agreement.proposal.accept")}
              </Button>
              <Button onClick={() => setMode("counter")}>{text("agreement.proposal.counter")}</Button>
              <Button variant="ghost" onClick={() => setAsking("decline")}>
                {text("agreement.proposal.decline")}
              </Button>
            </div>
          )}
        </div>
      )}

      {(a.state === "awaiting_signature" || a.state === "signed" || ended) && a.terms && (
        <Disclosure summary={text("agreement.open")} defaultOpen={a.state === "awaiting_signature"}>
          <div className="pt-3">
            <TermsSummary terms={a.terms} />
          </div>
        </Disclosure>
      )}
      {a.state === "awaiting_signature" && <AwaitingSignature agreement={a} active={active} busy={busy === "prepare"} onPrepare={() => void prepare()} onWithdraw={() => setAsking("withdraw")} otherName={otherName} />}
      {a.state === "signed" && a.signedAt && (
        <div className="flex flex-col gap-1">
          <p className="m-0 text-[14px]">{text("agreement.signed", { date: formatMomentDate(a.signedAt) })}</p>
          <p className="m-0 text-[13px] text-text-muted">{text("agreement.signed.note")}</p>
        </div>
      )}

      {active && !ended && (
        <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
          {a.state === "signed" && <Button onClick={() => setMode("replace")}>{text("agreement.replace")}</Button>}
          <Button variant="ghost" onClick={() => setAsking("end")}>
            {text("agreement.end")}
          </Button>
        </div>
      )}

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
          toast.confirm(text("agreement.proposal.declined", { name: otherName }));
          onChanged();
        }}
      />
    </article>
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
      <div data-agreement-sign="prepare" className="flex flex-col items-start gap-3">
        <InlineNotice title={text("agreement.proposal.accepted")} body={company ? undefined : text("agreement.sign.waitCompany", { orgName: otherName })} />
        {company && active && (
          <Button variant="primary" loading={busy} onClick={onPrepare}>
            {text("agreement.sign.prepare")}
          </Button>
        )}
      </div>
    );
  }
  const signed = s.signers.filter((x) => x.signedAt).map((x) => x.name);
  const waiting = s.signers.filter((x) => !x.signedAt).map((x) => x.name);
  const mineOpen = s.myRequestId !== null && s.signers.some((x) => x.requestId === s.myRequestId && !x.signedAt);
  return (
    <div data-agreement-sign="waiting" className="flex flex-col items-start gap-3">
      <p className="m-0 text-[14px]">{signed.length > 0 ? text("agreement.sign.who", { signed: signed.join(", "), waiting: waiting.join(", ") }) : text("signing.row.waitingOn", { name: waiting.join(", ") })}</p>
      <div className="flex flex-wrap gap-2">
        {mineOpen && (
          <Button variant="primary" href={href("signingDocument", { id: s.myRequestId! })}>
            {text("agreement.sign.self")}
          </Button>
        )}
        {company && active && (
          <Button variant="ghost" onClick={onWithdraw}>
            {text("agreement.sign.withdraw")}
          </Button>
        )}
      </div>
    </div>
  );
}
