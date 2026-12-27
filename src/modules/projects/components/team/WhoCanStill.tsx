// Wie kan er nog (J2 3, D.7b): for a day and a role with open places, the first three people of the company and
// the network who are available, each with Kiezen. Kiezen puts him on one place per shift of that role on that day,
// the same way as the panel Wie zet je op deze plekken does. Hele netwerk opens that panel. Available means you
// can ask him, not that he says yes (F5). No price, no outcome. The day and the role are chosen on a line of their
// own under the title, so the whole choice can be read.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { dayOfWeek, formatDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Avatar,
  Button,
  Card,
  cx,
  focusRing,
  Select,
  Skeleton,
} from "~/core/ui";
import type { Planning } from "~/modules/projects/planning";
import {
  availableCandidates,
  fetchCandidates,
  type NetworkCandidate,
  type OpenDayRole,
  openDayRoles,
  type Slot,
  type StaffCandidate,
} from "~/modules/projects/team";

export interface WhoCanStillProps {
  planning: Planning;
  projectId: string;
  roleNames: Map<string, string>;
  onStaff: (person: StaffCandidate, slots: Slot[]) => Promise<void>;
  onNetwork: (person: NetworkCandidate, slots: Slot[]) => Promise<void>;
  onAll: (slots: Slot[]) => void;
  /** The shift chosen from the planbord (?shift=, J5): its day and role come first when it has open places. */
  focusShift?: string | null;
}

const shown = 3;

/** A day and a role, or all open days of a role (day "all", with how many days). */
type Choice = OpenDayRole & { days?: number };

export function WhoCanStill({
  planning,
  projectId,
  roleNames,
  onStaff,
  onNetwork,
  onAll,
  focusShift = null,
}: WhoCanStillProps) {
  const text = useText();
  const perDay = openDayRoles(planning);
  // A role with open places on more days also gets Alle open dagen: Kiezen then puts him on every one of
  // them. Available there means free on all of those days (team_availability), 3.138.
  const allDays: Choice[] = [...new Set(perDay.map((c) => c.roleId))].flatMap((roleId) => {
    const of = perDay.filter((c) => c.roleId === roleId);
    return of.length > 1 ? [{ day: "all", roleId, slots: of.flatMap((c) => c.slots), days: of.length }] : [];
  });
  const choices: Choice[] = [...allDays, ...perDay];
  const [chosen, setChosen] = useState<string | null>(null);
  // While one Kiezen runs, it shows that it is busy and the others wait: no second click (D.7b, 3.137).
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (key: string, work: () => Promise<void>) => {
    setBusy(key);
    try {
      await work();
    } finally {
      setBusy(null);
    }
  };
  const keyOf = (c: Choice) => `${c.day}|${c.roleId}`;
  const current: Choice | null =
    choices.find((c) => keyOf(c) === chosen) ??
    (focusShift
      ? perDay.find((c) => c.slots.some((s) => s.shiftId === focusShift))
      : undefined) ??
    perDay[0] ??
    null;
  const candidates = useQuery({
    queryKey: [
      "teamCandidates",
      projectId,
      current
        ? current.slots
            .map((s) => `${s.shiftId}|${s.roleId}`)
            .sort()
            .join(",")
        : "",
    ],
    queryFn: () => fetchCandidates(projectId, current!.slots),
    enabled: current !== null,
    staleTime: 60_000,
  });
  const people = availableCandidates(candidates.data);
  const isStaff = (p: StaffCandidate | NetworkCandidate): p is StaffCandidate =>
    "memberId" in p;

  return (
    <div data-who-can="">
      <Card
        title={text("team.whoCan.title")}
        as="h2"
        region
        flush
        footer={
          current ? (
            <>
              <button
                type="button"
                onClick={() => onAll(current.slots)}
                className={cx(
                  "cursor-pointer rounded-sm text-[13px] leading-5 font-medium text-interactive hover:text-interactive-hover",
                  focusRing,
                )}
              >
                {text("team.whoCan.all")}
              </button>
              {people.length > 0 && (
                <span className="text-[12px] leading-[18px] text-text-muted tabular-nums">
                  {text("team.whoCan.count", {
                    shown: Math.min(shown, people.length),
                    total: people.length,
                  })}
                </span>
              )}
            </>
          ) : undefined
        }
      >
        {choices.length > 0 && current && (
          <div className="border-b border-border-subtle px-4 py-2.5">
            <Select
              name="who-can"
              label={text("team.whoCan.pick")}
              value={keyOf(current)}
              onChange={setChosen}
              options={choices.map((c) => ({
                value: keyOf(c),
                label: c.days
                  ? text("team.whoCan.allDays", { count: c.days, role: roleNames.get(c.roleId) ?? "" })
                  : text("team.whoCan.option", {
                  day: `${weekdayName(dayOfWeek(c.day), "short")} ${formatDay(c.day).slice(0, 5)}`,
                  role: roleNames.get(c.roleId) ?? "",
                }),
              }))}
            />
          </div>
        )}
        {!current ? (
          <p className="m-0 px-4 py-3 text-[13px] leading-5 text-text-secondary">
            {text("team.whoCan.none")}
          </p>
        ) : candidates.isPending ? (
          <div aria-hidden="true" className="flex flex-col gap-2 px-4 py-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : people.length === 0 ? (
          <p className="m-0 px-4 py-3 text-[13px] leading-5 text-text-secondary">
            {text(current.days ? "team.whoCan.emptyAll" : "team.whoCan.empty")}
          </p>
        ) : (
          <ul className="m-0 list-none p-0">
            {people.slice(0, shown).map((p) => (
              <li
                key={isStaff(p) ? `s-${p.memberId}` : `n-${p.connectionId}`}
                className="flex items-center gap-3 border-b border-border-subtle px-4 py-2.5 last:border-b-0"
              >
                <Avatar
                  name={p.name}
                  size="md"
                  tone={isStaff(p) ? "pink" : "sky"}
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[14px] leading-5 font-medium">
                    {p.name}
                  </span>
                  <span className="truncate text-[12px] leading-[18px] text-text-muted">
                    {isStaff(p)
                      ? text("team.person.employee")
                      : (p.businessName ?? text("team.person.booking"))}
                  </span>
                </span>
                <Button
                  size="sm"
                  loading={busy === (isStaff(p) ? `s-${p.memberId}` : `n-${p.connectionId}`)}
                  disabled={busy !== null}
                  onClick={() =>
                    void run(isStaff(p) ? `s-${p.memberId}` : `n-${p.connectionId}`, () =>
                      isStaff(p) ? onStaff(p, current.slots) : onNetwork(p, current.slots),
                    )
                  }
                >
                  <span aria-hidden="true">{text("team.whoCan.choose")}</span>
                  <span className="sr-only">
                    {text("team.whoCan.chooseName", { name: p.name })}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
