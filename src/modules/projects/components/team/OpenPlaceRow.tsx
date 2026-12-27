// An open place of a role on a shift (J2 3, D.7b): a dashed row with how many in the network can that day, and
// Iemand kiezen, which picks the place and opens the panel Wie zet je op deze plekken. The box keeps picking more
// places at once, and the menu picks all open places of the role on the day or the same place on all days, so a
// planner with a hundred places still does it in one go. The count is only fetched for a day that is open.
// With people under Kan (U.9e) the row is that of the mockup of U.9a: {n} open plekken and choose below, without the
// box and the menu, so there is one kind of box on the place: the one under Kan.
import "~/core/i18n/ask";
import { useQuery } from "@tanstack/react-query";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Dropdown } from "~/core/ui";
import {
  availableCandidates,
  fetchCandidates,
  type Slot,
  slotKey,
} from "~/modules/projects/team";

export interface OpenPlaceRowProps {
  projectId: string;
  role: string;
  open: number;
  /** The place on this shift, and the places the menu can pick. */
  slot: Slot;
  daySlots: Slot[];
  allDaysSlots: Slot[];
  selected: boolean;
  /** The day is open: only then the count of who can is fetched. */
  dayOpen: boolean;
  canEdit: boolean;
  /** People stand under Kan for this place, and the planner can choose them. */
  kan?: boolean;
  onToggle: (slots: Slot[], on: boolean) => void;
  onChoose: (slots: Slot[]) => void;
  /** Who signed off here proposed someone (3.139): the company sees whether that person is in its network. */
  proposals?: Array<{ id: string; proposerName: string; name: string; inNetwork: boolean }>;
}

export function OpenPlaceRow({
  projectId,
  role,
  open,
  slot,
  daySlots,
  allDaysSlots,
  selected,
  dayOpen,
  canEdit,
  kan = false,
  onToggle,
  onChoose,
  proposals = [],
}: OpenPlaceRowProps) {
  const text = useText();
  const candidates = useQuery({
    queryKey: ["teamCandidates", projectId, slotKey(slot)],
    queryFn: () => fetchCandidates(projectId, [slot]),
    enabled: dayOpen && canEdit && !kan,
    staleTime: 60_000,
  });
  const can = candidates.data
    ? availableCandidates(candidates.data).length
    : null;
  return (
    <li
      data-open-place={slotKey(slot)}
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
    >
      <span
        aria-hidden="true"
        className="grid size-7 place-items-center rounded-full border border-dashed border-border-strong text-[14px] leading-none text-text-muted"
      >
        +
      </span>
      <span className="flex min-w-0 flex-col">
        {kan ? (
          <>
            <span className="text-[14px] leading-5 font-medium">
              <span aria-hidden="true">{text("ask.can.openPlaces", { count: open })}</span>
              <span className="sr-only">{text("team.slot.open", { role })}</span>
            </span>
            <span className="text-[12px] leading-4 text-text-secondary">{text("ask.can.openHint")}</span>
          </>
        ) : canEdit ? (
          <Checkbox
            name={`slot-${slotKey(slot)}`}
            checked={selected}
            onChange={(on) => onToggle([slot], on)}
          >
            <span className="text-[14px] leading-5 font-medium">
              <span aria-hidden="true">
                {open > 1
                  ? text("team.day.open", { count: open })
                  : text("team.place.open")}
              </span>
              <span className="sr-only">
                {text("team.slot.open", { role })}
              </span>
            </span>
          </Checkbox>
        ) : (
          <span className="text-[14px] leading-5 font-medium">
            {open > 1
              ? text("team.day.open", { count: open })
              : text("team.place.open")}
          </span>
        )}
        {proposals.map((r) => (
          <span key={r.id} data-open-proposal={r.id} className="text-[12px] leading-4 text-text-secondary">
            {text("team.replacement.slot", { name: r.proposerName, replacement: r.name })}
            {r.inNetwork && <> · {text("team.replacement.network")}</>}
          </span>
        ))}
        {!kan && can !== null && (
          <span
            className="text-[12px] leading-4 text-text-secondary"
            data-open-can={can}
          >
            {can === 0
              ? text("team.place.none")
              : text("team.place.can", { count: can })}
          </span>
        )}
      </span>
      {canEdit && (
        <span className="col-start-2 flex flex-wrap items-center gap-2 sm:col-start-3 sm:justify-end">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onChoose([slot])}
          >
            {text("team.place.choose")}
          </Button>
          {!kan && (daySlots.length > 1 || allDaysSlots.length > 1) && (
            <Dropdown
              align="end"
              trigger={
                <>
                  <span aria-hidden="true" className="text-[16px] leading-none">
                    ⋯
                  </span>
                  <span className="sr-only">{text("team.slot.menu")}</span>
                </>
              }
              buttonClassName="inline-flex h-7 min-w-8 items-center justify-center rounded-sm border border-border-default bg-surface px-2 text-text-secondary hover:bg-surface-sunken"
              items={[
                ...(daySlots.length > 1
                  ? [
                      {
                        label: text("team.select.role", { role }),
                        onSelect: () => onToggle(daySlots, true),
                      },
                    ]
                  : []),
                ...(allDaysSlots.length > 1
                  ? [
                      {
                        label: text("team.select.allDays"),
                        onSelect: () => onToggle(allDaysSlots, true),
                      },
                    ]
                  : []),
              ]}
            />
          )}
        </span>
      )}
    </li>
  );
}
