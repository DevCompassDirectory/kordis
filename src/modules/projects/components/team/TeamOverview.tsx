// Overzicht en bevestigen (J3, D.7b): how many of the places are filled, as a large number and a bar, split into
// geaccepteerd, via leveranciers, gevraagd and open, and since U.9e who can and waits on the choice of the planner and
// who waits on a message (Laten weten). Under it Planning bevestigen, with a line that says what is
// still open; once confirmed the day of it, and after a change Opnieuw bevestigen with the line that something
// changed right under it (rule 10). Too many, too few and clashes per day and role stand on the days themselves.
// Kordis judges nothing: words and purple, never green or orange. Since P.24 the button stands in Rond maken, with
// how many wait on an afgerond dossier; Inplannen shows the way there instead (ARCHITECTUUR 3.134).
import type { ReactNode } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import type { Planning } from "~/modules/projects/planning";
import { placeBreakdown } from "~/modules/projects/team";

export interface TeamOverviewProps {
  planning: Planning;
  canEdit: boolean;
  /** Planning bevestigen, in Rond maken. Without it the overview shows the way to Rond maken (confirmHref). */
  onConfirm?: () => void;
  confirmHref?: string;
  /** The project is an option (O.42): this stands in the place of Planning bevestigen. */
  option?: ReactNode;
  /** People whose dossier is not afgerond: they are not confirmed yet. */
  waitingDossier?: number;
  /** Kan (U.9e): who can on an open place, and who can on a full one and waits on Laten weten. */
  can?: number;
  waitingWord?: number;
}

export function TeamOverview({
  planning,
  canEdit,
  onConfirm,
  confirmHref,
  option,
  waitingDossier = 0,
  can = 0,
  waitingWord = 0,
}: TeamOverviewProps) {
  const text = useText();
  const places = placeBreakdown(planning);
  const again = planning.confirmedAt !== null;
  const share =
    places.total > 0
      ? Math.min(100, Math.round((places.filled / places.total) * 100))
      : 0;
  const rows = [
    {
      key: "accepted",
      label: text("team.overview.accepted"),
      value: places.accepted,
    },
    { key: "crew", label: text("team.overview.crew"), value: places.crew },
    { key: "asked", label: text("team.overview.asked"), value: places.asked },
    { key: "open", label: text("team.overview.open"), value: places.open },
    ...(can > 0
      ? [{ key: "can", label: text("team.overview.can"), value: can }]
      : []),
    ...(waitingWord > 0
      ? [
          {
            key: "waitingWord",
            label: text("team.overview.waitingWord"),
            value: waitingWord,
          },
        ]
      : []),
  ];
  return (
    <section
      aria-labelledby="team-overview-title"
      data-overview=""
      className="rounded-lg border border-border-subtle bg-surface-raised shadow-sm"
    >
      <h2
        id="team-overview-title"
        className="m-0 flex min-h-12 items-center border-b border-border-subtle px-4 py-2 text-[14px] leading-5 font-semibold"
      >
        {text("team.overview.title")}
      </h2>
      <div className="flex flex-col gap-3 px-4 py-4">
        <p
          className="m-0 flex items-baseline gap-2"
          data-overview-filled={places.filled}
        >
          <span className="text-[28px] leading-8 font-semibold tabular-nums">
            {places.filled}
          </span>
          <span className="text-[14px] leading-5 text-text-secondary">
            {text("team.overview.places", { total: places.total })}
          </span>
        </p>
        <span
          aria-hidden="true"
          className="block h-2 overflow-hidden rounded-full bg-surface-sunken"
        >
          <span
            className="block h-full rounded-full bg-interactive"
            style={{ width: `${share}%` }}
          />
        </span>
        <dl className="m-0 flex flex-col">
          {rows.map((row) => (
            <div
              key={row.key}
              data-overview-part={row.key}
              className="flex items-center justify-between gap-3 border-b border-border-subtle py-2 last:border-b-0"
            >
              <dt className="text-[14px] leading-5 text-text-secondary">
                {row.label}
              </dt>
              <dd
                className={
                  row.key === "open" && row.value > 0
                    ? "m-0 text-[14px] leading-5 font-semibold text-interactive tabular-nums"
                    : "m-0 text-[14px] leading-5 font-semibold tabular-nums"
                }
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
        {!onConfirm ? (
          confirmHref && canEdit ? (
            <div className="flex flex-col gap-2" data-overview-next="">
              {!again && places.open === 0 && (
                <p className="m-0 text-center text-[12px] leading-4 font-medium">
                  {text("team.overview.allFilled")}
                </p>
              )}
              <Button variant="secondary" href={confirmHref} block>
                {text("team.plan.confirm.action")}
              </Button>
              <p className="m-0 text-center text-[12px] leading-4 text-text-secondary">
                {again
                  ? text("team.confirmed", {
                      date: formatMomentDate(planning.confirmedAt!),
                    })
                  : text("team.plan.confirm")}
              </p>
            </div>
          ) : null
        ) : option && canEdit ? (
          option
        ) : canEdit && (!again || planning.changedSinceConfirm) ? (
          <div className="flex flex-col gap-2">
            <Button
              variant={again ? "secondary" : "primary"}
              onClick={onConfirm}
              block
            >
              {text(again ? "team.confirm.again" : "team.confirm")}
            </Button>
            {waitingDossier > 0 && (
              <p
                data-overview-waiting={waitingDossier}
                className="m-0 text-center text-[12px] leading-4 text-text-secondary"
              >
                {text("team.confirm.waitingDossier", { count: waitingDossier })}
              </p>
            )}
            {/* Under the button what it is about: after a change since confirming, that, with the day of the
                confirmation; before, what is still open (the dialog says that again). */}
            <p
              data-team-confirmed={again ? "" : undefined}
              className="m-0 flex flex-col text-center text-[12px] leading-4 text-text-secondary"
            >
              {again ? (
                <>
                  <span>{text("team.confirmed.changed")}</span>
                  <span className="text-text-muted">
                    {text("team.confirmed", {
                      date: formatMomentDate(planning.confirmedAt!),
                    })}
                  </span>
                </>
              ) : places.open > 0 ? (
                text("team.confirm.open", { count: places.open })
              ) : (
                text("team.overview.allFilled")
              )}
            </p>
          </div>
        ) : again ? (
          <div className="flex flex-col gap-2">
            {/* Confirmed, and someone is not rond yet: he is confirmed on his own after the last signature (3.139),
              so there is nothing to confirm again. */}
            {canEdit && waitingDossier > 0 && (
              <p
                data-overview-waiting={waitingDossier}
                className="m-0 text-center text-[12px] leading-4 text-text-secondary"
              >
                {text("team.confirm.waitingDossier", { count: waitingDossier })}
              </p>
            )}
            <p
              data-team-confirmed=""
              className="m-0 flex flex-col text-center text-[12px] leading-4 text-text-secondary"
            >
              {planning.changedSinceConfirm && (
                <span>{text("team.confirmed.changed")}</span>
              )}
              <span>
                {text("team.confirmed", {
                  date: formatMomentDate(planning.confirmedAt!),
                })}
              </span>
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
