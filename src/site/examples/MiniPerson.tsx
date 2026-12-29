import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import type { EPerson } from "./fixtures";

const tones = {
  brand: "bg-interactive-subtle text-interactive",
  blue: "bg-accent-sky-bg text-accent-sky-fg",
  grey: "bg-surface-sunken text-text-secondary",
};

const initials = (name: string) =>
  name
    .split(" ")
    .filter((part) => part[0] === part[0]?.toUpperCase())
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

/** Someone in Wie kan (a-p): the letters of the name, the name, and what they said. */
export function MiniPerson({ person, lifted = false }: { person: EPerson; lifted?: boolean }) {
  const text = useText();
  const parts = [
    person.via && text("site.example.via", { supplier: person.via }),
    person.yesOn && text("site.example.yesOn", { days: person.yesOn }),
    person.holdUntil && text("site.example.holdUntil", { day: person.holdUntil }),
    person.noAnswer && text("site.example.noAnswer"),
  ].filter(Boolean);
  return (
    <div
      data-person=""
      data-lifted={lifted ? "" : undefined}
      className={cx(
        "flex min-w-0 items-center gap-2.5",
        person.noAnswer && "opacity-60",
        lifted && "-m-2 rounded-[10px] bg-surface p-2 shadow-window motion-safe:-translate-x-1.5 motion-safe:-rotate-[1.5deg]",
      )}
    >
      <span className={cx("grid size-[30px] flex-none place-items-center rounded-full text-[11px] font-bold", tones[person.tone])}>
        {initials(person.name)}
      </span>
      <div className="min-w-0">
        <b className="block truncate text-[13.5px] font-semibold">{person.name}</b>
        <small className="block truncate text-[12px] text-text-muted">{parts.join(" · ")}</small>
      </div>
    </div>
  );
}
