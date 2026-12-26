// Eerdere intakes (F2 3): date and version, each to open and read. They never change. A list, so each
// folds open as an item of an Accordion (ARCHITECTUUR 3.102).
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Accordion, AccordionItem } from "~/core/ui";
import type { IntakeRecord } from "~/modules/passport/intake";
import { IntakeAnswers } from "./IntakeAnswers";

export function IntakeHistory({ intakes }: { intakes: IntakeRecord[] }) {
  const text = useText();
  if (intakes.length === 0) return null;
  return (
    <section className="flex flex-col gap-2 pt-2" data-block="intake-history">
      <h2 className="m-0 text-[15px] leading-6 font-semibold">
        {text("intake.history.title")}
      </h2>
      <Accordion>
        {intakes.map((intake) => (
          <AccordionItem
            key={intake.id}
            title={text("intake.history.row", {
              date: formatMomentDate(intake.filledAt),
              version: intake.version.version,
            })}
          >
            <IntakeAnswers intake={intake} />
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
