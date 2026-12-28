// Vaste afspraken on E12 and F9 (ARCHITECTUUR 3.66): the agreements of one relation, each with its state, as an
// accordion in one card (ARCHITECTUUR 3.102), the ended ones last. The company fills in what was discussed; the
// zzp'er offers one of his own sets, as a copy, or fills in himself what they discussed (P.19, 3.126). A project lead never gets this block: the page leaves it out. An
// ended relation without agreements has no block at all.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/agreement";
import { today } from "~/core/i18n/format";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import {
  Accordion,
  Button,
  Card,
  ChoiceGroup,
  EmptyState,
  ErrorState,
  Field,
  Select,
  Skeleton,
  useToast,
} from "~/core/ui";
import { fetchAgreements, proposeTerms } from "~/modules/network/agreements";
import type { Side } from "~/modules/network/network";
import { fetchOwnTerms } from "~/modules/passport";
import { AgreementItem } from "./AgreementCard";
import { AgreementForm } from "./AgreementForm";
import { failureText } from "./failure";

export function AgreementsBlock({
  connectionId,
  side,
  otherName,
  workerOrgId,
  hiringOrgId,
  active,
}: {
  connectionId: string;
  side: Side;
  otherName: string;
  workerOrgId?: string | null;
  /** The company side: its work roles to choose for an agreement (ARCHITECTUUR 3.143). */
  hiringOrgId?: string | null;
  /** An ended relation is read only. */
  active: boolean;
}) {
  const text = useText();
  const toast = useToast();
  const agreements = useQuery({
    queryKey: ["agreements", connectionId],
    queryFn: () => fetchAgreements(connectionId),
  });
  const worker = side === "worker";
  const own = useQuery({
    queryKey: ["ownTerms", workerOrgId],
    queryFn: () => fetchOwnTerms(workerOrgId!),
    enabled: worker && Boolean(workerOrgId),
  });
  const roles = useQuery({
    queryKey: ["workRoles", hiringOrgId],
    queryFn: () => fetchWorkRoles(hiringOrgId!),
    enabled: !worker && Boolean(hiringOrgId),
  });
  const roleList = (roles.data ?? []).map((r) => ({ id: r.id, name: r.name }));
  const [adding, setAdding] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  // How the zzp'er proposes: one of his sets, or filled in himself. Without sets he fills in himself.
  const [how, setHow] = useState<"set" | "own" | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = () => void agreements.refetch();

  if (agreements.isError) {
    return (
      <Card title={text("person.agreements.title")}>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={refresh}
        />
      </Card>
    );
  }
  if (agreements.isPending) {
    return (
      <Card title={text("person.agreements.title")}>
        <div aria-hidden="true">
          <Skeleton shape="row" />
        </div>
      </Card>
    );
  }
  const list = agreements.data;
  const current = list.filter((a) => a.state !== "ended");
  const earlier = list.filter((a) => a.state === "ended");
  if (list.length === 0 && !active) return null;

  async function offer() {
    if (!chosen) return;
    setBusy(true);
    const set = own.data?.find((s) => s.id === chosen);
    const result = await proposeTerms({
      connectionId,
      ownTermsId: chosen,
      name: set?.name,
      effectiveFrom: today(),
    });
    setBusy(false);
    if (!result.ok) return toast.problem(failureText(result.error, text));
    toast.confirm(text("agreement.proposed", { name: otherName }));
    setAdding(false);
    setChosen(null);
    setHow(null);
    refresh();
  }

  const hasSets = (own.data?.length ?? 0) > 0;
  const workerHow = how ?? (hasSets ? "set" : "own");
  const stopAdding = () => {
    setAdding(false);
    setChosen(null);
    setHow(null);
  };

  const addLabel = worker
    ? text(current.length === 0 ? "client.offer" : "client.propose")
    : text(
        current.length === 0
          ? "person.agreements.add"
          : "person.agreements.addAnother",
      );

  const empty = current.length === 0 && !adding && active;
  return (
    <Card
      title={text("person.agreements.title")}
      count={list.length > 0 ? list.length : undefined}
      flush
      action={
        active && !adding ? (
          <Button onClick={() => setAdding(true)}>{addLabel}</Button>
        ) : undefined
      }
    >
      <div
        data-agreements=""
        className="flex flex-col divide-y divide-border-subtle"
      >
        {adding && !worker && (
          <div className="p-4">
            <AgreementForm
              mode="new"
              otherName={otherName}
              intro={text("agreement.form.company", { name: otherName })}
              roles={roleList}
              onCancel={() => setAdding(false)}
              onSubmit={async (draft) => {
                const result = await proposeTerms({
                  connectionId,
                  name: draft.name,
                  effectiveFrom: draft.effectiveFrom ?? undefined,
                  terms: draft.terms,
                  note: draft.note || undefined,
                  workRoleIds: draft.workRoleIds,
                });
                if (!result.ok) return failureText(result.error, text);
                toast.confirm(text("agreement.proposed", { name: otherName }));
                setAdding(false);
                refresh();
                return null;
              }}
            />
          </div>
        )}
        {adding && worker && (
          <div data-offer="" className="flex flex-col gap-5 p-4">
            {own.isPending ? (
              <div aria-hidden="true">
                <Skeleton shape="row" />
              </div>
            ) : hasSets ? (
              <Field label={text("agreement.offer.how")}>
                <ChoiceGroup<"set" | "own">
                  name="offer-how"
                  layout="row"
                  value={workerHow}
                  onChange={setHow}
                  options={[
                    { value: "set", label: text("agreement.offer.set") },
                    { value: "own", label: text("agreement.offer.own") },
                  ]}
                />
              </Field>
            ) : null}
            {!own.isPending && workerHow === "set" && hasSets && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label={text("agreement.offer.title", {
                      orgName: otherName,
                    })}
                  >
                    <Select
                      name="own-terms"
                      value={chosen}
                      onChange={setChosen}
                      options={(own.data ?? []).map((s) => ({
                        value: s.id,
                        label: s.name,
                      }))}
                    />
                  </Field>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    loading={busy}
                    disabled={!chosen}
                    onClick={() => void offer()}
                  >
                    {text("agreement.propose")}
                  </Button>
                  <Button variant="ghost" onClick={stopAdding}>
                    {text("common.cancel")}
                  </Button>
                </div>
              </>
            )}
            {!own.isPending && workerHow === "own" && (
              <AgreementForm
                mode="new"
                otherName={otherName}
                intro={text("agreement.form.worker", { name: otherName })}
                onCancel={stopAdding}
                onSubmit={async (draft) => {
                  const result = await proposeTerms({
                    connectionId,
                    name: draft.name,
                    effectiveFrom: draft.effectiveFrom ?? undefined,
                    terms: draft.terms,
                    note: draft.note || undefined,
                  });
                  if (!result.ok) return failureText(result.error, text);
                  toast.confirm(
                    text("agreement.proposed", { name: otherName }),
                  );
                  stopAdding();
                  refresh();
                  return null;
                }}
              />
            )}
          </div>
        )}
        {empty && (
          <EmptyState
            title={text("person.agreements.empty.title")}
            body={
              worker
                ? text("clients.agreements.empty")
                : text("person.agreements.empty.body", { name: otherName })
            }
          />
        )}
        {list.length > 0 && (
          // The accordion lies in the card without a frame of its own: its rows run from edge to edge.
          <div className="[&>ul]:rounded-none [&>ul]:border-0">
            <Accordion>
              {[...current, ...earlier].map((a) => (
                <AgreementItem
                  key={a.id}
                  agreement={a}
                  otherName={otherName}
                  connectionId={connectionId}
                  roles={worker ? undefined : roleList}
                  onChanged={refresh}
                  active={active && a.state !== "ended"}
                />
              ))}
            </Accordion>
          </div>
        )}
      </div>
    </Card>
  );
}
