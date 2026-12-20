// Mijn ondernemingen (H1 3 and 4): each company with your role, and the button to work for another.
// Switching changes the menu and all data, and goes to the start of that company.
import { useNavigate } from "react-router";
import { type ActiveParty, useSwitchParty } from "~/core/auth/activeParty";
import { startOfParty } from "~/core/auth/signIn";
import "~/core/i18n/app";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, List, ListRow } from "~/core/ui";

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
    <List columns={["minmax(0,1fr)", "auto"]}>
      {parties.map((item) => (
        <ListRow
          key={item.orgId}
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
