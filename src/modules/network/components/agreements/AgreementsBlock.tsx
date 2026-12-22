// Vaste afspraken on E12 and F9 (ARCHITECTUUR 3.66): the agreements of one relation, each with its state.
// The company fills in what was discussed; the zzp'er offers one of his own sets, as a copy. Ended ones
// fold away under Eerdere afspraken. A project lead never gets this block: the page leaves it out.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/agreement";
import { today } from "~/core/i18n/format";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Card, Disclosure, EmptyState, ErrorState, Field, InlineNotice, Select, Skeleton, useToast } from "~/core/ui";
import { fetchAgreements, proposeTerms } from "~/modules/network/agreements";
import type { Side } from "~/modules/network/network";
import { fetchOwnTerms } from "~/modules/passport";
import { AgreementCard } from "./AgreementCard";
import { AgreementForm } from "./AgreementForm";
import { failureText } from "./failure";

export function AgreementsBlock({
  connectionId,
  side,
  otherName,
  workerOrgId,
  active,
}: {
  connectionId: string;
  side: Side;
  otherName: string;
  workerOrgId?: string | null;
  /** An ended relation is read only. */
  active: boolean;
}) {
  const text = useText();
  const toast = useToast();
  const agreements = useQuery({ queryKey: ["agreements", connectionId], queryFn: () => fetchAgreements(connectionId) });
  const worker = side === "worker";
  const own = useQuery({ queryKey: ["ownTerms", workerOrgId], queryFn: () => fetchOwnTerms(workerOrgId!), enabled: worker && Boolean(workerOrgId) });
  const [adding, setAdding] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = () => void agreements.refetch();

  if (agreements.isError) {
    return (
      <Card title={text("person.agreements.title")}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />
      </Card>
    );
  }
  if (agreements.isPending) {
    return (
      <Card title={text("person.agreements.title")}>
        <Skeleton shape="row" />
      </Card>
    );
  }
  const list = agreements.data;
  const current = list.filter((a) => a.state !== "ended");
  const earlier = list.filter((a) => a.state === "ended");

  async function offer() {
    if (!chosen) return;
    setBusy(true);
    const set = own.data?.find((s) => s.id === chosen);
    const result = await proposeTerms({ connectionId, ownTermsId: chosen, name: set?.name, effectiveFrom: today() });
    setBusy(false);
    if (!result.ok) return toast.problem(failureText(result.error, text));
    toast.confirm(text("agreement.proposed", { name: otherName }));
    setAdding(false);
    setChosen(null);
    refresh();
  }

  const addLabel = worker ? text(current.length === 0 ? "client.offer" : "client.propose") : text(current.length === 0 ? "person.agreements.add" : "person.agreements.addAnother");

  return (
    <Card title={text("person.agreements.title")} action={active && !adding ? <Button onClick={() => setAdding(true)}>{addLabel}</Button> : undefined}>
      <div data-agreements className="flex flex-col gap-4">
        {adding && !worker && (
          <AgreementForm
            mode="new"
            otherName={otherName}
            intro={text("agreement.form.company", { name: otherName })}
            onCancel={() => setAdding(false)}
            onSubmit={async (draft) => {
              const result = await proposeTerms({ connectionId, name: draft.name, effectiveFrom: draft.effectiveFrom ?? undefined, terms: draft.terms, note: draft.note || undefined });
              if (!result.ok) return failureText(result.error, text);
              toast.confirm(text("agreement.proposed", { name: otherName }));
              setAdding(false);
              refresh();
              return null;
            }}
          />
        )}
        {adding && worker && (
          <div data-offer className="flex flex-col gap-4 rounded-[10px] border border-border-subtle p-4">
            {own.data && own.data.length === 0 ? (
              <InlineNotice
                title={text("clients.empty.noTerms")}
                action={
                  <Button size="sm" href={href("ownTerms")}>
                    {text("passport.terms.empty.action")}
                  </Button>
                }
              />
            ) : (
              <div className="max-w-[420px]">
                <Field label={text("agreement.offer.title", { orgName: otherName })}>
                  <Select name="own-terms" value={chosen} onChange={setChosen} options={(own.data ?? []).map((s) => ({ value: s.id, label: s.name }))} />
                </Field>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {own.data && own.data.length > 0 && (
                <Button variant="primary" loading={busy} disabled={!chosen} onClick={() => void offer()}>
                  {text("agreement.propose")}
                </Button>
              )}
              <Button variant="ghost" onClick={() => setAdding(false)}>
                {text("common.cancel")}
              </Button>
            </div>
          </div>
        )}
        {current.length === 0 && !adding && active && (
          <EmptyState title={text("person.agreements.empty.title")} body={worker ? text("clients.empty.noTerms") : text("person.agreements.empty.body", { name: otherName })} />
        )}
        {current.map((a) => (
          <AgreementCard key={a.id} agreement={a} otherName={otherName} connectionId={connectionId} onChanged={refresh} active={active} />
        ))}
        {earlier.length > 0 && (
          <Disclosure summary={text("agreement.earlier")}>
            <div className="flex flex-col gap-3 pt-3">
              {earlier.map((a) => (
                <AgreementCard key={a.id} agreement={a} otherName={otherName} connectionId={connectionId} onChanged={refresh} active={false} />
              ))}
            </div>
          </Disclosure>
        )}
      </div>
    </Card>
  );
}
