// E12 Persoon in het netwerk (ARCHITECTUUR 3.64): a detail page (redesign rule 7). The head has the name, the
// business, the place and since when; Inhuren and Bericht sturen top right, De relatie beeindigen and Uitnodiging
// intrekken in Meer. The work stands left: the standing agreements (AgreementsBlock, 2.5, ARCHITECTUUR 3.66, only
// for who manages the network), the jobs at this company, his availability (3.1) and his passport if he shares it.
// On the right a PropertiesPanel with how to reach him and his groups. An open invitation and an ended relation
// are a notice under the head. Inhuren opens HireStartDialog and then E6 (2.6). Bericht sturen opens Berichten
// (J8, P.14), not for a project lead. Owner and planner also have Favoriet in the head, the own note, the
// Terugblik per job and, when he shows it and shares his passport, the Terugblik van andere opdrachtgevers
// (E12 10, P.16). A project lead sees none of these.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import {
  DetailLayout,
  type PropertiesBlock,
  PropertiesPanel,
} from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Avatar,
  Button,
  Card,
  Dropdown,
  type DropdownProps,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import { AgreementsBlock } from "~/modules/network/components/agreements/AgreementsBlock";
import { AvailabilityBlock } from "~/modules/network/components/AvailabilityBlock";
import { EndConnection } from "~/modules/network/components/EndConnection";
import { FavouriteToggle } from "~/modules/network/components/FavouriteToggle";
import { NoteBlock } from "~/modules/network/components/NoteBlock";
import { PassportReviewsBlock } from "~/modules/network/components/PassportReviewsBlock";
import { PersonReviewsBlock } from "~/modules/network/components/PersonReviewsBlock";
import { GroupsDialog } from "~/modules/network/components/GroupsPicker";
import { JobList } from "~/modules/network/components/JobList";
import { PassportBlock } from "~/modules/network/components/PassportBlock";
import {
  fetchGroups,
  fetchNote,
  fetchPassportReviews,
  fetchPerson,
  fetchPersonReviews,
  remindInvite,
  revokeInvite,
  rowName,
} from "~/modules/network/network";
import { HireStartDialog } from "~/modules/projects";
import { connectionParties, useStartConversation } from "~/modules/messages";

export default function NetworkPersonPage() {
  const { id } = useParams();
  const text = useText();
  const toast = useToast();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const role = party.status === "ready" ? party.party.role : null;
  const manage = role !== null && hasPermission(role, "network.manage");
  // A project lead sees the terugblikken of jobs on his own projects, no note and no favourite (E12 8).
  const seesReviews = manage || role === "project_lead";
  const person = useQuery({
    queryKey: ["networkPerson", id],
    queryFn: () => fetchPerson(id!),
    enabled: Boolean(id),
  });
  const groups = useQuery({
    queryKey: ["networkGroups", orgId],
    queryFn: () => fetchGroups(orgId!),
    enabled: orgId !== null && manage,
  });
  const note = useQuery({
    queryKey: ["connectionNote", id],
    queryFn: () => fetchNote(id!),
    enabled: Boolean(id) && manage,
  });
  const reviews = useQuery({
    queryKey: ["personReviews", id],
    queryFn: () => fetchPersonReviews(id!),
    enabled: Boolean(id) && seesReviews,
  });
  const sharing = person.data?.state === "active" && person.data.sharesPassport;
  const passportReviews = useQuery({
    queryKey: ["passportReviews", id],
    queryFn: () => fetchPassportReviews(id!),
    enabled: Boolean(id) && manage && sharing,
  });
  const [busy, setBusy] = useState<"remind" | "revoke" | null>(null);
  const [hiring, setHiring] = useState(false);
  const [ending, setEnding] = useState(false);
  const [grouping, setGrouping] = useState(false);
  const conversation = useStartConversation();
  const back = { label: text("network.title"), href: href("network") };

  if (person.isError) {
    return (
      <PageShell
        title={text("network.title")}
        primaryAction={null}
        back={back}
        width="wide"
      >
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void person.refetch()}
        />
      </PageShell>
    );
  }
  if (person.isPending) {
    return (
      <PageShell title={null} primaryAction={null} back={back} width="wide">
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </PageShell>
    );
  }
  const p = person.data;
  if (!p) {
    return (
      <PageShell
        title={text("network.title")}
        primaryAction={null}
        back={back}
        width="wide"
      >
        <Card>
          <EmptyState title={text("common.error.notFound")} />
        </Card>
      </PageShell>
    );
  }
  const name = rowName(p);
  const refresh = () => void person.refetch();
  const isActive = p.state === "active";
  const invited = p.state === "invited";
  const ownInvite = manage && invited && p.initiatedBy === "hiring_org";

  async function remind() {
    setBusy("remind");
    const result = await remindInvite(p!.id);
    setBusy(null);
    if (!result.ok) return toast.problem(text("common.error.generic"));
    toast.confirm(
      text("person.pending.reminded", { email: result.data.email }),
    );
    refresh();
  }

  async function revoke() {
    setBusy("revoke");
    try {
      await revokeInvite(p!.id);
      toast.confirm(text("person.pending.revoked"));
      refresh();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  // Meer (redesign rule 2): what ends something, with a line above it.
  const menu: DropdownProps["items"] = [
    ...(manage && isActive
      ? [
          {
            label: text("person.end"),
            onSelect: () => setEnding(true),
            danger: true,
            divider: true,
          },
        ]
      : []),
    ...(ownInvite
      ? [
          {
            label: text("person.pending.revoke"),
            onSelect: () => void revoke(),
            danger: true,
            divider: true,
          },
        ]
      : []),
  ];

  // How to reach him (E12 1) and his groups (E12 8), in the column on the right.
  const email = p.email ?? (invited ? p.inviteEmail : null);
  const contact = [
    ...(email
      ? [
          {
            label: text("person.contact.email"),
            value: <a href={`mailto:${email}`}>{email}</a>,
          },
        ]
      : []),
    ...(p.phone && isActive
      ? [
          {
            label: text("person.contact.phone"),
            value: <a href={`tel:${p.phone}`}>{p.phone}</a>,
          },
        ]
      : []),
  ];
  const groupNames = (groups.data ?? [])
    .filter((g) => p.groups.includes(g.id))
    .map((g) => g.name);
  const blocks: PropertiesBlock[] = [
    ...(contact.length > 0 && (isActive || invited)
      ? [
          {
            key: "contact",
            title: text("person.contact.title"),
            rows: contact,
          },
        ]
      : []),
    // Without any group in the company the block would say Geen groep with no way on: groups are made in Netwerk.
    ...(manage && isActive && (groups.data ?? []).length > 0
      ? [
          {
            key: "groups",
            title: text("person.groups.title"),
            rows: [
              {
                label: text("person.groups.member"),
                value: (
                  <span data-groups="">
                    {groupNames.length > 0
                      ? groupNames.join(", ")
                      : text("person.groups.member.none")}
                  </span>
                ),
              },
            ],
            onEdit: () => setGrouping(true),
          },
        ]
      : []),
  ];

  // Favoriet (E12 10): for owner and planner, once the note row is read, so the star never jumps.
  const favourite =
    manage && isActive && orgId && note.isSuccess ? (
      <FavouriteToggle
        orgId={orgId}
        connectionId={p.id}
        name={name}
        favourite={note.data?.favourite ?? false}
      />
    ) : null;

  const notice =
    p.state === "ended" ? (
      <InlineNotice
        title={text("person.ended.notice", {
          name: p.endedBy ?? "",
          date: p.endedAt ? formatMomentDate(p.endedAt) : "",
        })}
      />
    ) : invited ? (
      <div data-pending="">
        <InlineNotice
          title={text("person.pending.body", { name })}
          action={
            ownInvite ? (
              <Button
                size="sm"
                loading={busy === "remind"}
                disabled={busy !== null}
                onClick={() => void remind()}
              >
                {text("person.pending.remind")}
              </Button>
            ) : undefined
          }
        />
      </div>
    ) : undefined;

  return (
    <div data-page="network-person">
      <PageShell
        title={name}
        mark={<Avatar name={name} size="lg" tone="sky" />}
        subtitle={
          [
            p.businessName,
            p.city,
            p.acceptedAt && isActive
              ? text("person.since", { date: formatMomentDate(p.acceptedAt) })
              : null,
          ]
            .filter(Boolean)
            .join(" · ") || undefined
        }
        titleAside={
          menu.length > 0 || favourite ? (
            <span className="flex items-center gap-2">
              {favourite}
              {menu.length > 0 && (
                <Dropdown
                  align="end"
                  trigger={text("common.more")}
                  items={menu}
                />
              )}
            </span>
          ) : undefined
        }
        // Na opzeggen: no hiring (E12 5). Bericht sturen (E12 10, J8) for owner and planner only.
        primaryAction={
          manage && isActive
            ? { label: text("person.hire"), onClick: () => setHiring(true) }
            : null
        }
        secondaryAction={
          manage && isActive
            ? {
                label: text("person.message"),
                loading: conversation.busy,
                onClick: () =>
                  void conversation.start({
                    kind: "connection",
                    name,
                    withId: async () =>
                      (await connectionParties(p.id))?.workerProfileId ?? null,
                  }),
              }
            : undefined
        }
        back={back}
        notice={notice}
        width="wide"
      >
        {/* On a phone Contact stands above the work: you reach him first (E12 1). The labels take only their own width,
            and the column is 300 pixels (rule 7, wide), so an e-mail address such as info@meers-eventsupport.nl fits
            on one line. */}
        <DetailLayout
          wide
          aside={
            blocks.length > 0 ? (
              <PropertiesPanel blocks={blocks} labelWidth="auto" />
            ) : undefined
          }
          asideFirstOnPhone
        >
          <div className="flex flex-col gap-4">
            {manage && !invited && (
              <AgreementsBlock
                connectionId={p.id}
                side="hiring_org"
                otherName={name}
                hiringOrgId={orgId}
                active={isActive}
              />
            )}
            {!invited && (
              <Card
                title={text("person.jobs.title")}
                count={p.jobs.length > 0 ? p.jobs.length : undefined}
                flush
              >
                <JobList
                  jobs={p.jobs}
                  empty={text("person.jobs.empty")}
                  linked
                />
              </Card>
            )}
            {manage && !invited && orgId && note.isSuccess && (
              <NoteBlock
                orgId={orgId}
                connectionId={p.id}
                name={name}
                note={note.data}
              />
            )}
            {seesReviews && !invited && reviews.data && (
              <PersonReviewsBlock name={name} reviews={reviews.data} />
            )}
            {isActive && <AvailabilityBlock connectionId={p.id} name={name} />}
            {isActive && <PassportBlock person={p} name={name} />}
            {manage && sharing && passportReviews.data && (
              <PassportReviewsBlock
                name={name}
                reviews={passportReviews.data}
              />
            )}
          </div>
        </DetailLayout>
      </PageShell>
      {orgId && hiring && (
        <HireStartDialog
          open
          onClose={() => setHiring(false)}
          orgId={orgId}
          connectionId={p.id}
          personName={name}
        />
      )}
      {manage && isActive && (
        <EndConnection
          connectionId={p.id}
          label={text("person.end")}
          title={text("person.end.title", { name })}
          body={text("person.end.body", { name })}
          done={text("person.end.done", { name })}
          onEnded={refresh}
          open={ending}
          onClose={() => setEnding(false)}
        />
      )}
      {grouping && (
        <GroupsDialog
          open
          onClose={() => setGrouping(false)}
          connectionId={p.id}
          groups={groups.data ?? []}
          current={p.groups}
          onSaved={refresh}
        />
      )}
    </div>
  );
}
