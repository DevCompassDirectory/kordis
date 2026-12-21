// Eerdere intakes (F2 3): date and version, each to open and read. They never change.
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Card, Disclosure } from "~/core/ui";
import type { IntakeRecord } from "~/modules/passport/intake";
import { IntakeAnswers } from "./IntakeAnswers";

export function IntakeHistory({ intakes }: { intakes: IntakeRecord[] }) {
  const text = useText();
  if (intakes.length === 0) return null;
  return (
    <Card title={text("intake.history.title")}>
      <div className="flex flex-col gap-3" data-block="intake-history">
        {intakes.map((intake) => (
          <Disclosure key={intake.id} summary={text("intake.history.row", { date: formatMomentDate(intake.filledAt), version: intake.version.version })}>
            <IntakeAnswers intake={intake} />
          </Disclosure>
        ))}
      </div>
    </Card>
  );
}
