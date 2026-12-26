// Uitnodigingen die openstaan (J13 3): an invitation with the role crew to someone in service, with his name and
// address, its roles and when it went. Herinner sends it again (invite-member revokes the old link); Intrekken through revoke_org_invite,
// which a planner may for the role crew (0084). A zzp'er invited into the crew (P.13b) stands here too until he
// accepts his kennismaking: Herinner is invite-connection with the relation, Intrekken revoke_connection_invite,
// which ends the relation and so takes him out of the crew. Each invitation is an accordion item (ARCHITECTUUR 3.102):
// closed the name, the kind and when it went; open the address, the roles, Herinner and Intrekken.
import { useState } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { RoleLabels } from "~/core/patterns";
import { Accordion, AccordionItem, Button, Card, DefinitionRow, useToast } from "~/core/ui";
import { type CrewInvitation, type CrewRow, inviteCrewMember, remindCrewWorker, revokeCrewInvite, revokeCrewWorker } from "~/modules/crew/crewMembers";
import { requestFailure } from "~/modules/crew/crewRequests";

interface Line {
  key: string;
  name: string | null;
  email: string;
  kind: "employee" | "worker";
  sentAt: string | null;
  roles: string[];
  remind: () => Promise<{ ok: boolean; failure?: string }>;
  revoke: () => Promise<boolean>;
}

export function PendingInvitations({
  orgId,
  invitations,
  workers = [],
  open,
  onChanged,
}: {
  orgId: string;
  invitations: CrewInvitation[];
  /** Zzp'ers invited into the crew who did not accept yet. */
  workers?: CrewRow[];
  open: boolean;
  onChanged: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  if (invitations.length === 0 && workers.length === 0) return null;

  const lines: Line[] = [
    ...invitations.map((invite): Line => ({
      key: invite.tokenId,
      name: invite.name,
      email: invite.email,
      kind: "employee",
      sentAt: invite.sentAt,
      roles: invite.roles.map((r) => r.name),
      remind: async () => {
        const result = await inviteCrewMember(orgId, invite.email, invite.roles.map((r) => r.id), invite.name ?? undefined);
        return result.ok ? { ok: true } : { ok: false, failure: text(requestFailure(result.error)) };
      },
      revoke: () => revokeCrewInvite(orgId, invite.tokenId),
    })),
    ...workers.map((w): Line => ({
      key: w.id,
      name: w.name || null,
      email: w.email ?? "",
      kind: "worker",
      sentAt: w.invitedAt,
      roles: w.roles.map((r) => r.name),
      remind: async () => {
        if (!w.connectionId) return { ok: false, failure: text("common.error.generic") };
        const result = await remindCrewWorker(w.connectionId);
        return result.ok ? { ok: true } : { ok: false, failure: text(requestFailure(result.error)) };
      },
      revoke: async () => (w.connectionId ? revokeCrewWorker(w.connectionId) : false),
    })),
  ];

  async function remindLine(line: Line) {
    setBusy(line.key);
    const result = await line.remind();
    setBusy(null);
    if (!result.ok) return toast.problem(result.failure ?? text("common.error.generic"));
    toast.confirm(text("crew.pending.reminded", { email: line.email }));
    onChanged();
  }

  async function revokeLine(line: Line) {
    setBusy(line.key);
    const ok = await line.revoke();
    setBusy(null);
    if (!ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("crew.pending.revoked", { email: line.email }));
    onChanged();
  }

  return (
    <Card title={text("crew.pending.title")}>
      <div data-pending-invitations="">
        <Accordion>
          {lines.map((invite) => (
            <AccordionItem
              key={invite.key}
              title={invite.name ?? invite.email}
              meta={[text(invite.kind === "employee" ? "crew.kind.employee" : "crew.kind.worker"), invite.sentAt ? text("crew.pending.sent", { date: formatMomentDate(invite.sentAt) }) : null]
                .filter(Boolean)
                .join(" · ")}
            >
              <div data-pending={invite.key} data-kind={invite.kind} className="flex flex-col gap-3">
                <dl className="m-0">
                  <DefinitionRow label={text("crew.member.email")}>{invite.email}</DefinitionRow>
                  {invite.roles.length > 0 && (
                    <DefinitionRow label={text("crew.col.roles")}>
                      <RoleLabels roles={invite.roles} />
                    </DefinitionRow>
                  )}
                </dl>
                <div className="flex flex-wrap gap-2">
                  {open && (
                    <Button variant="secondary" size="sm" loading={busy === invite.key} onClick={() => void remindLine(invite)}>
                      {text("crew.pending.remind")}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" disabled={busy === invite.key} onClick={() => void revokeLine(invite)}>
                    {text("crew.pending.revoke")}
                  </Button>
                </div>
              </div>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Card>
  );
}
