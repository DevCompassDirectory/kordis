// The tabs of Mijn crew (J13 1): Crew and Beschikbaarheid (J15), each with its own address.
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { PageTabs } from "~/core/layout";
import { href } from "~/core/routing/paths";

export function CrewTabs() {
  const text = useText();
  return (
    <PageTabs
      label={text("crew.title")}
      tabs={[
        { key: "crew", label: text("crew.tab.crew"), href: href("crew") },
        { key: "availability", label: text("crew.tab.availability"), href: href("crewAvailability") },
      ]}
    />
  );
}
