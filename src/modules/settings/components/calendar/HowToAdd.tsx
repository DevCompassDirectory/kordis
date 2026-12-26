// Hoe je het toevoegt (H6 3.3): per agenda three steps, read on the help pages of Google, Apple and Microsoft
// (TEKSTEN-APP-M3 5, 3.4). Folded, so the page stays short; whoever uses one agenda opens one. A list folds as
// an Accordion (ARCHITECTUUR 3.102).
import "~/core/i18n/calendar";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Accordion, AccordionItem } from "~/core/ui";

export const calendarApps = ["google", "apple", "outlook"] as const;
export type CalendarApp = (typeof calendarApps)[number];

const steps: Record<
  CalendarApp,
  { name: TextKey; steps: [TextKey, TextKey, TextKey] }
> = {
  google: {
    name: "calendar.how.google",
    steps: [
      "calendar.how.google.step1",
      "calendar.how.google.step2",
      "calendar.how.google.step3",
    ],
  },
  apple: {
    name: "calendar.how.apple",
    steps: [
      "calendar.how.apple.step1",
      "calendar.how.apple.step2",
      "calendar.how.apple.step3",
    ],
  },
  outlook: {
    name: "calendar.how.outlook",
    steps: [
      "calendar.how.outlook.step1",
      "calendar.how.outlook.step2",
      "calendar.how.outlook.step3",
    ],
  },
};

export function HowToAdd({ bare = false }: { bare?: boolean }) {
  const text = useText();
  const items = calendarApps.map((app) => (
    <AccordionItem key={app} title={text(steps[app].name)}>
      <ol
        data-calendar-app={app}
        className="m-0 flex list-decimal flex-col gap-2 pl-5 text-[14px] leading-[22px] text-text-secondary"
      >
        {steps[app].steps.map((key) => (
          <li key={key}>{text(key)}</li>
        ))}
      </ol>
    </AccordionItem>
  ));
  // Bare: the rows of a card that has its own frame (Instellingen). Otherwise the list has a frame of its own.
  if (bare)
    return (
      <ul data-calendar-how="" className="m-0 list-none p-0">
        {items}
      </ul>
    );
  return (
    <div data-calendar-how="">
      <Accordion>{items}</Accordion>
    </div>
  );
}
