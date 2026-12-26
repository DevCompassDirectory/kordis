// An open place of a role on a shift (J2 3, D.7b): a dashed row with how many in the network can that day, and
// Iemand kiezen, which picks the place and opens the panel Wie zet je op deze plekken. The box keeps picking more
// places at once, and the menu picks all open places of the role on the day or the same place on all days, so a
// planner with a hundred places still does it in one go. The count is only fetched for a day that is open.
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
  onToggle: (slots: Slot[], on: boolean) => void;
  onChoose: (slots: Slot[]) => void;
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
  onToggle,
  onChoose,
}: OpenPlaceRowProps) {
  const text = useText();
  const candidates = useQuery({
    queryKey: ["teamCandidates", projectId, slotKey(slot)],
    queryFn: () => fetchCandidates(projectId, [slot]),
    enabled: dayOpen && canEdit,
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
        {canEdit ? (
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
        {can !== null && (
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
          {(daySlots.length > 1 || allDaysSlots.length > 1) && (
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
              buttonClassName="inline-flex h-7 items-center rounded-sm border border-transparent px-2 text-[12px] font-medium text-text-secondary hover:bg-surface-sunken hover:text-text-primary"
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
