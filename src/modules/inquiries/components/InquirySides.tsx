// Aan mij and Van mij (F7 8, E13 5): a sole trader who hires has both under the one Uitvragen in his menu.
// Van mij is E13, Aan mij is F7. Anyone else sees nothing here.
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Tabs } from "~/core/ui";

export function InquirySides({ active }: { active: "toMe" | "fromMe" }) {
  const text = useText();
  const navigate = useNavigate();
  const party = useActiveParty();
  if (party.status !== "ready" || party.party.kind !== "sole_trader" || !party.party.canHostProjects) return null;
  return (
    <Tabs
      tabs={[
        { key: "toMe", label: text("inquiries.tab.toMe") },
        { key: "fromMe", label: text("inquiries.tab.fromMe") },
      ]}
      active={active}
      onChange={(key) => void navigate(href(key === "toMe" ? "myInquiries" : "inquiries"))}
    />
  );
}
