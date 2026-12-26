// Mijn ondernemingen (H1 3 and 4): each company with your role, and the button to work for another.
// Switching changes the menu and all data, and goes to the start of that company. The rows run from edge to
// edge in their card (List bare), with the avatar of the switcher before the name, so on a phone the button
// goes under the name instead of squeezing it.
import { useNavigate } from "react-router";
import { type ActiveParty, useSwitchParty } from "~/core/auth/activeParty";
import { startOfParty } from "~/core/auth/signIn";
import "~/core/i18n/app";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Avatar, Button, List, ListRow } from "~/core/ui";

const roleKeys = {
  owner: "common.role.owner",
  planner: "common.role.planner",
  project_lead: "common.role.project_lead",
  employee: "common.role.employee",
} as const;

export function MyParties({
  party,
  parties,
}: {
  party: ActiveParty;
  parties: ActiveParty[];
}) {
  const text = useText();
  const switchParty = useSwitchParty();
  const navigate = useNavigate();
  return (
    <List bare columns={["minmax(0,1fr)", "auto", "auto"]}>
      {parties.map((item) => (
        <ListRow
          key={item.orgId}
          lead={<Avatar name={item.name} size="md" />}
          primary={item.name}
          secondary={
            item.role in roleKeys
              ? [text(roleKeys[item.role as keyof typeof roleKeys])]
              : []
          }
          trailing={
            item.orgId === party.orgId ? undefined : (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  switchParty(item.orgId);
                  void navigate(startOfParty(item));
                }}
              >
                {text("app.switcher.switch", { name: item.name })}
              </Button>
            )
          }
        />
      ))}
    </List>
  );
}
