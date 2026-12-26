// Waar je het adres vindt (H6 10, punt 4): per dienst a few words, folded as an Accordion (ARCHITECTUUR 3.102), so
// whoever uses one calendar opens one. The precise steps are on the help page of that calendar (calendar.find.help).
import "~/core/i18n/calendar";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { AccordionItem } from "~/core/ui";
import { type Provider, providers } from "~/modules/settings/calendarSources";

const find: Record<Provider, TextKey> = {
  icloud: "calendar.find.icloud",
  google: "calendar.find.google",
  outlook: "calendar.find.outlook",
  other: "calendar.find.other",
};

export const serviceKey: Record<Provider, TextKey> = {
  icloud: "calendar.source.service.icloud",
  google: "calendar.source.service.google",
  outlook: "calendar.source.service.outlook",
  other: "calendar.source.service.other",
};

export function FindAddress() {
  const text = useText();
  return (
    <ul data-calendar-find="" className="m-0 list-none p-0">
      {providers.map((provider) => (
        <AccordionItem key={provider} title={text(serviceKey[provider])}>
          <div
            data-calendar-find-provider={provider}
            className="flex flex-col gap-2"
          >
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text(find[provider])}
            </p>
            <p className="m-0 text-[12px] leading-[18px] text-text-muted">
              {text("calendar.find.help")}
            </p>
          </div>
        </AccordionItem>
      ))}
    </ul>
  );
}
