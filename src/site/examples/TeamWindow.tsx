import { useText } from "~/core/i18n/useText";
import { eProject, eShifts, eWhoCan } from "./fixtures";
import { MiniPerson } from "./MiniPerson";
import { MiniProjectHead } from "./MiniProjectHead";
import { MiniShift } from "./MiniShift";
import { MiniTabs } from "./MiniTabs";
import { SiteWindow } from "./SiteWindow";

/**
 * Inplannen of Festival Zuid when nearly everything is round (a-stage in E): three shifts and Wie
 * kan next to them, with Mark lifted as if he is being dragged. Wie kan shows in a window of 860 or wider.
 */
export function TeamWindow({ decorative = false }: { decorative?: boolean }) {
  const text = useText();
  return (
    <SiteWindow title={eProject.name} label={decorative ? undefined : text("site.example.window.team")} side="projects">
      <MiniProjectHead name={eProject.name} when={eProject.when} />
      <MiniTabs current="team" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-[18px] @min-[860px]:grid-cols-[minmax(0,1fr)_250px]">
        <div className="flex min-w-0 flex-col gap-3">
          {eShifts.map((shift) => (
            <MiniShift key={shift.day} shift={shift} />
          ))}
        </div>
        <div data-who-can="" className="hidden flex-col gap-2.5 self-start rounded-xl border border-border-faint p-3 @min-[860px]:flex">
          <div className="flex justify-between font-semibold">
            {text("site.example.whoCan")}
            <span className="font-medium text-text-muted">{eWhoCan.length}</span>
          </div>
          {eWhoCan.map((person, index) => (
            <MiniPerson key={person.name} person={person} lifted={index === 0} />
          ))}
        </div>
      </div>
    </SiteWindow>
  );
}
