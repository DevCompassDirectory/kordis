// Open uitnodigingen (E10 5, F9 3): what was sent and still waits, and what came in, in one card with its count.
// A received one is accepted or declined in its row; a sent one is reminded or revoked, on the person or right here.
// In Netwerk each row has the avatar of every other row for a person (redesign rule 8); Opdrachtgevers has none.
import { useState } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Avatar, Button, Card, List, ListRow, useToast } from "~/core/ui";
import {
  acceptConnection,
  declineConnection,
  revokeInvite,
  type Side,
} from "~/modules/network/network";

export interface Pending {
  id: string;
  initiatedBy: Side;
  name: string;
  email: string | null;
  createdAt: string;
}

export function PendingInvites({
  side,
  orgId,
  items,
  onChange,
}: {
  side: Side;
  orgId: string;
  items: Pending[];
  onChange: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const company = side === "hiring_org";
  if (items.length === 0) return null;

  async function accept(item: Pending) {
    setBusy(item.id);
    const result = await acceptConnection({ connectionId: item.id, orgId });
    setBusy(null);
    if (!result.ok) return toast.problem(text("common.error.generic"));
    toast.confirm(
      text(company ? "network.pending.accepted" : "clients.pending.accepted", {
        name: item.name,
      }),
    );
    onChange();
  }

  async function decline(item: Pending) {
    setBusy(item.id);
    const result = await declineConnection({ connectionId: item.id });
    setBusy(null);
    if (!result.ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("network.pending.declined"));
    onChange();
  }

  async function revoke(item: Pending) {
    setBusy(item.id);
    try {
      await revokeInvite(item.id);
      toast.confirm(text("clients.pending.revoked"));
      onChange();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card
      title={text(company ? "network.pending.title" : "clients.pending.title")}
      count={items.length}
      flush
    >
      <div data-pending="">
        <List bare columns={["minmax(0,1fr)", "auto"]}>
          {items.map((item) => {
            const received = item.initiatedBy !== side;
            return (
              <ListRow
                key={item.id}
                lead={
                  company ? (
                    <Avatar name={item.name} size="md" tone="sky" />
                  ) : undefined
                }
                {...(!received && company
                  ? { href: href("networkPerson", { id: item.id }) }
                  : {})}
                primary={
                  <span data-invite={received ? "received" : "sent"}>
                    {received
                      ? text(
                          company
                            ? "network.pending.received"
                            : "clients.pending.received",
                          { name: item.name },
                        )
                      : company
                        ? text("network.pending.sent", {
                            name: item.name,
                            date: formatMomentDate(item.createdAt),
                          })
                        : text("clients.pending.sent", {
                            email: item.email ?? item.name,
                            date: formatMomentDate(item.createdAt),
                          })}
                  </span>
                }
                trailing={
                  received ? (
                    <span className="flex flex-wrap justify-end gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={busy === item.id}
                        onClick={() => void accept(item)}
                      >
                        {text(
                          company
                            ? "network.pending.accept"
                            : "clients.pending.accept",
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy === item.id}
                        onClick={() => void decline(item)}
                      >
                        {text(
                          company
                            ? "network.pending.decline"
                            : "clients.pending.decline",
                        )}
                      </Button>
                    </span>
                  ) : !company ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      loading={busy === item.id}
                      onClick={() => void revoke(item)}
                    >
                      {text("clients.pending.revoke")}
                    </Button>
                  ) : undefined
                }
              />
            );
          })}
        </List>
      </div>
    </Card>
  );
}
