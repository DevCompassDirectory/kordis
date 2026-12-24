// On the passport of a sole trader: the way to Beschikbaarheid (F5 2). Agenda comes with step 3.2; until
// then this is where he finds it.
import { CalendarDays } from "lucide-react";
import "~/core/i18n/availability";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Card } from "~/core/ui";

export function AvailabilityLink() {
  const text = useText();
  return (
    <Card title={text("availability.title")}>
      <div className="flex flex-col items-start gap-3" data-block="availability">
        <p className="m-0 text-[14px] text-text-secondary">{text("availability.lead")}</p>
        <Button variant="secondary" size="sm" href={href("availability")} icon={<CalendarDays aria-hidden="true" className="h-4 w-4" />}>
          {text("passport.availability.link")}
        </Button>
      </div>
    </Card>
  );
}
