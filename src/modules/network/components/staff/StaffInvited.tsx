// Uitgenodigd and Eerder in Eigen personeel (J6 3): who has not accepted yet, with the roles that hold after
// accepting, and who has no access any more. The invitation itself is managed in Team en rollen (H3), by the owner:
// the way there stands in the head of the card. Eerder is folded, with its count.
import { Link } from "react-router";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import {
  Accordion,
  AccordionCount,
  AccordionItem,
  Card,
  List,
  ListRow,
} from "~/core/ui";
import type { StaffInvitation, StaffOverview } from "~/modules/network/staff";

export function StaffInvited({
  invitations,
  owner,
}: {
  invitations: StaffInvitation[];
  owner: boolean;
}) {
  const text = useText();
  if (invitations.length === 0) return null;
  return (
    <div data-staff-invited="">
      <Card
        title={text("staff.invited.title")}
        count={invitations.length}
        flush
        action={
          owner ? (
            <Link className="text-[13px] leading-5" to={href("settingsTeam")}>
              {text("staff.invited.manage")}
            </Link>
          ) : undefined
        }
      >
        <p className="m-0 border-b border-border-subtle px-4 py-3 text-[13px] leading-5 text-text-secondary">
          {text("staff.invited.note")}
        </p>
        <List bare columns={["minmax(0,1fr)", "auto"]}>
          {invitations.map((i) => (
            <ListRow
              key={i.tokenId}
              stackOnPhone
              primary={
                <span className="flex min-w-0 flex-col">
                  <span className="[overflow-wrap:anywhere]">{i.email}</span>
                  <span className="text-[12px] leading-[18px] font-normal text-text-muted">
                    {text("staff.invited.since", {
                      date: formatMomentDate(i.sentAt),
                    })}
                  </span>
                </span>
              }
              secondary={[
                i.roles.length > 0
                  ? text("staff.invited.roles", {
                      roles: i.roles.map((r) => r.name).join(", "),
                    })
                  : "",
              ]}
            />
          ))}
        </List>
      </Card>
    </div>
  );
}

function Earlier({ earlier }: { earlier: StaffOverview["earlier"] }) {
  const text = useText();
  return (
    <Accordion separate>
      <AccordionItem
        title={text("network.filter.earlier")}
        aside={<AccordionCount>{earlier.length}</AccordionCount>}
        flush
      >
        <div data-staff-earlier="">
          <List bare columns={["minmax(0,1fr)", "auto"]}>
            {earlier.map((e) => (
              <ListRow
                key={e.id}
                primary={e.name}
                secondary={[
                  text("staff.earlier.row", {
                    date: formatDay(e.since.slice(0, 10)),
                  }),
                ]}
              />
            ))}
          </List>
        </div>
      </AccordionItem>
    </Accordion>
  );
}

StaffInvited.Earlier = Earlier;
