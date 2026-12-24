// Hoe je het toevoegt (H6 3.3): per agenda three steps, read on the help pages of Google, Apple and Microsoft
// (TEKSTEN-APP-M3 5, 3.4). Folded, so the page stays short; whoever uses one agenda opens one.
import "~/core/i18n/calendar";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Disclosure } from "~/core/ui";

export const calendarApps = ["google", "apple", "outlook"] as const;
export type CalendarApp = (typeof calendarApps)[number];

const steps: Record<CalendarApp, { name: TextKey; steps: [TextKey, TextKey, TextKey] }> = {
  google: { name: "calendar.how.google", steps: ["calendar.how.google.step1", "calendar.how.google.step2", "calendar.how.google.step3"] },
  apple: { name: "calendar.how.apple", steps: ["calendar.how.apple.step1", "calendar.how.apple.step2", "calendar.how.apple.step3"] },
  outlook: { name: "calendar.how.outlook", steps: ["calendar.how.outlook.step1", "calendar.how.outlook.step2", "calendar.how.outlook.step3"] },
};

export function HowToAdd() {
  const text = useText();
  return (
    <div data-calendar-how="" className="flex flex-col gap-2">
      {calendarApps.map((app) => (
        <div key={app} data-calendar-app={app} className="rounded-md border border-border-subtle px-4 py-3">
          <Disclosure summary={<span className="text-[14px] font-medium">{text(steps[app].name)}</span>}>
            <ol className="m-0 mt-3 flex list-decimal flex-col gap-2 pl-5 text-[14px] leading-[22px] text-text-secondary">
              {steps[app].steps.map((key) => (
                <li key={key}>{text(key)}</li>
              ))}
            </ol>
          </Disclosure>
        </div>
      ))}
    </div>
  );
}
