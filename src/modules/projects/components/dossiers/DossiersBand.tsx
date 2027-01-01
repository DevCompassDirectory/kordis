// The band on top of Dossiers (E4.1, O.53a): the dossier stands apart from the planning. Whoever is on a place
// keeps it; the company rounds everything off before the first shift. On the right how many days are left.
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Pill } from "~/core/ui";

export function DossiersBand({ firstShiftOn, daysLeft }: { firstShiftOn: string | null; daysLeft: number | null }) {
  const text = useText();
  return (
    <div
      data-dossiers-band=""
      className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface px-3.5 py-3"
    >
      <p className="m-0 min-w-0 flex-1 text-[13.5px] leading-5">
        <strong className="font-semibold">{text("people.parties.band.title")}</strong>{" "}
        {firstShiftOn && (
          <span className="text-text-secondary">{text("people.parties.band.body", { day: formatShortDay(firstShiftOn) })}</span>
        )}
      </p>
      {daysLeft !== null && daysLeft >= 0 && (
        <span className="flex-none">
          <Pill>
            {daysLeft === 0
              ? text("people.parties.band.today")
              : text("people.parties.band.days", { count: daysLeft })}
          </Pill>
        </span>
      )}
    </div>
  );
}
