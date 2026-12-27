// F9 4 Opdrachtgever: who the contact is (a name and an address, never a phone number of a planner),
// whether the zzp'er shares his passport, his jobs there, and ending the relation (ARCHITECTUUR 3.64).
// The standing agreements are in AgreementsBlock (2.5, ARCHITECTUUR 3.66). Bericht sturen opens Berichten (P.14).
// The Terugblik with this client is in ClientReviewsBlock (F9 10, P.16); when he shares his passport and shows his
// terugblikken on it, the line under the switch says the company sees those too.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useSession } from "~/core/auth/session";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
  Switch,
  useToast,
} from "~/core/ui";
import { AgreementsBlock } from "~/modules/network/components/agreements/AgreementsBlock";
import { ClientReviewsBlock } from "~/modules/network/components/ClientReviewsBlock";
import { CrewShareBlock } from "~/modules/network/components/CrewShareBlock";
import { EndConnection } from "~/modules/network/components/EndConnection";
import { JobList } from "~/modules/network/components/JobList";
import {
  fetchClient,
  fetchClientReviews,
  fetchShowReviews,
  setPassportSharing,
} from "~/modules/network/network";
import { connectionParties, MessageButton } from "~/modules/messages";

export default function ClientPage() {
  const { id } = useParams();
  const text = useText();
  const toast = useToast();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const detail = useQuery({
    queryKey: ["client", id],
    queryFn: () => fetchClient(id!),
    enabled: Boolean(id),
  });
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  const reviews = useQuery({
    queryKey: ["clientReviews", id],
    queryFn: () => fetchClientReviews(id!),
    enabled:
      Boolean(id) && detail.data != null && detail.data.state !== "invited",
  });
  const showReviews = useQuery({
    queryKey: ["showReviews", userId],
    queryFn: () => fetchShowReviews(userId!),
    enabled: userId !== null && Boolean(detail.data?.sharesPassport),
  });
  const [saving, setSaving] = useState(false);
  const back = { label: text("clients.title"), href: href("clients") };

  if (detail.isError) {
    return (
      <PageShell title={text("clients.title")} primaryAction={null} back={back}>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void detail.refetch()}
        />
      </PageShell>
    );
  }
  if (detail.isPending) {
    return (
      <PageShell title={null} primaryAction={null} back={back}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </PageShell>
    );
  }
  const c = detail.data;
  if (!c) {
    return (
      <PageShell title={text("clients.title")} primaryAction={null} back={back}>
        <EmptyState title={text("common.error.notFound")} />
      </PageShell>
    );
  }
  const orgName = c.orgName;
  const refresh = () => void detail.refetch();

  async function share(on: boolean) {
    setSaving(true);
    try {
      await setPassportSharing(c!.id, on);
      toast.confirm(text("client.sharing.saved"));
      refresh();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div data-page="client">
      <PageShell
        title={orgName}
        subtitle={
          [
            c.city,
            c.acceptedAt && c.state === "active"
              ? text("client.since", { date: formatMomentDate(c.acceptedAt) })
              : null,
          ]
            .filter(Boolean)
            .join(" · ") || undefined
        }
        primaryAction={null}
        back={back}
      >
        <div className="flex flex-col gap-6">
          {c.state === "active" && (
            // Bericht sturen (F9, J8): the conversation is with the company, its owner and planners read it.
            <div data-message-start className="flex flex-col gap-1.5">
              <div>
                <MessageButton
                  label={text("client.message")}
                  kind="connection"
                  name={orgName}
                  withId={async () =>
                    (await connectionParties(c.id))?.hiringOrgId ?? null
                  }
                />
              </div>
              <p className="m-0 text-[13px] leading-5 text-text-muted">
                {text("client.message.note", { orgName })}
              </p>
            </div>
          )}
          {c.state === "ended" && (
            <InlineNotice
              title={text("client.ended.notice", {
                name: c.endedBy ?? "",
                date: c.endedAt ? formatMomentDate(c.endedAt) : "",
              })}
            />
          )}
          {c.contactName && (
            <Card>
              <p data-contact className="m-0 text-[15px]">
                {text("client.contact", { name: c.contactName })}
                {c.contactEmail && (
                  <>
                    {" · "}
                    <a href={`mailto:${c.contactEmail}`}>{c.contactEmail}</a>
                  </>
                )}
              </p>
            </Card>
          )}
          {c.state === "active" && (
            <Card>
              <div data-sharing className="flex flex-col gap-3">
                <Switch
                  name="share"
                  checked={c.sharesPassport}
                  onChange={(on) => {
                    if (!saving) void share(on);
                  }}
                  label={text("client.sharing.title", { orgName })}
                />
                <p className="m-0 text-[14px] text-text-muted">
                  {text(
                    c.sharesPassport
                      ? "client.sharing.on"
                      : "client.sharing.off",
                    { orgName },
                  )}
                </p>
                {c.sharesPassport && showReviews.data && (
                  <p className="m-0 text-[14px] text-text-muted">
                    {text("client.sharing.on.lookback", { orgName })}
                  </p>
                )}
              </div>
            </Card>
          )}
          {c.crew && <CrewShareBlock orgName={orgName} crew={c.crew} onChanged={refresh} />}
          {c.state !== "invited" && (
            <AgreementsBlock
              connectionId={c.id}
              side="worker"
              otherName={orgName}
              workerOrgId={orgId}
              active={c.state === "active"}
            />
          )}
          <Card
            title={text("client.jobs.title", { orgName })}
            count={c.jobs.length > 0 ? c.jobs.length : undefined}
            flush
          >
            <JobList
              jobs={c.jobs}
              empty={text("client.jobs.empty")}
              linked={false}
            />
          </Card>
          {reviews.data && (
            <ClientReviewsBlock orgName={orgName} reviews={reviews.data} />
          )}
          {c.state === "active" && (
            <div>
              <EndConnection
                connectionId={c.id}
                label={text("client.end")}
                title={text("client.end.title", { orgName })}
                body={text("client.end.body", { orgName })}
                done={text("client.end.done", { orgName })}
                onEnded={refresh}
              />
            </div>
          )}
        </div>
      </PageShell>
    </div>
  );
}
