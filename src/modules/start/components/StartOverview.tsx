// The figures of the Startpunt (E1, O.43), as docs/ontwerp/proef/bedrijf/startpunt.html: a band for the project that
// asks for attention first, four numbers, Bezetting per week, and Komende projecten. All from start_overview, in the
// same count as Inplannen. A number counts, it never judges: purple, never green or orange. Nowhere a price or an outcome.
import { CalendarRange, FileSignature, FolderOpen, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { HelpTip } from "~/core/content/HelpTip";
import { addDays, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Band, FillTrack, PairedBarChart, ProjectStand, StatCard, StatRow } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing, Select } from "~/core/ui";
import { initials } from "~/core/ui/Avatar";
import { StartCard } from "~/modules/start/components/StartCard";
import { type StartFigures, weekTotals } from "~/modules/start/start";

/** The project with open places whose first shift comes first: to the names that wait there, or else to asking. */
export function StartBanner({ figures: { urgent } }: { figures: StartFigures }) {
  const text = useText();
  if (!urgent) return null;
  const title = text("start.banner.open", { projectName: urgent.name, count: urgent.open });
  const first = text("start.banner.first", { day: formatShortDay(urgent.firstDay) });
  return (
    <section data-start-banner="" aria-label={title}>
      <Band
        title={title}
        body={urgent.names > 0 ? `${first} ${text("start.banner.names", { count: urgent.names })}` : first}
        action={
          <Button variant="primary" href={href(urgent.names > 0 ? "projectTeam" : "projectAsk", { id: urgent.projectId })}>
            {text(urgent.names > 0 ? "start.banner.action" : "start.action.ask")}
          </Button>
        }
      />
    </section>
  );
}

export function StartStats({ figures: f, toSign }: { figures: StartFigures; toSign: number }) {
  const text = useText();
  const dossiers =
    f.dossiersOpen === 0
      ? text("start.stat.dossiers.none")
      : [
          f.dossiersMine > 0 ? text("start.stat.dossiers.mine", { count: f.dossiersMine }) : text("start.stat.dossiers.others"),
          f.dossiersFirstDay && text("start.first", { day: formatShortDay(f.dossiersFirstDay) }),
        ]
          .filter(Boolean)
          .join(", ");
  return (
    <div aria-label={text("start.stat.label")} role="group">
      <StatRow>
        <StatCard
          label={text("start.stat.running")}
          value={String(f.running)}
          note={f.runningOptions > 0 ? text("start.stat.running.options", { count: f.runningOptions }) : text("start.stat.running.none")}
          icon={<FolderOpen />}
          href={href("projects")}
        />
        <StatCard
          label={text("start.stat.open")}
          value={String(f.openPlaces)}
          note={f.openProjects > 0 ? text("start.stat.open.note", { count: f.openProjects }) : text("start.stat.open.none")}
          icon={<Users />}
          href={href("planBoard")}
        />
        <StatCard
          label={text("start.stat.dossiers")}
          tip={<HelpTip text={text("start.stat.dossiers.tip")} article="project-dossiers" />}
          value={String(f.dossiersOpen)}
          note={dossiers}
          icon={<CalendarRange />}
          href={href("dossiers")}
        />
        <StatCard
          label={text("start.stat.sign")}
          value={String(toSign)}
          note={text(toSign > 0 ? "start.stat.sign.note" : "start.stat.sign.none")}
          icon={<FileSignature />}
          href={href("signing")}
        />
      </StatRow>
    </div>
  );
}

export function StartOccupancy({ figures }: { figures: StartFigures }) {
  const text = useText();
  const [period, setPeriod] = useState("6");
  const weeks = figures.weeks.slice(0, Number(period));
  const totals = weekTotals(weeks);
  return (
    <StartCard
      name="occupancy"
      title={text("start.chart.title")}
      tip={<HelpTip text={text("start.chart.tip")} article="planbord" />}
      action={
        <Select
          name="start-period"
          size="sm"
          label={text("start.chart.period")}
          value={period}
          onChange={setPeriod}
          options={(["6", "13"] as const).map((value) => ({ value, label: text(`start.chart.period.${value}` as const) }))}
        />
      }
    >
      <div className="flex flex-col gap-4 p-4">
        {totals.places === 0 ? (
          <p className="m-0 text-[14px] leading-5 text-text-secondary">{text("start.chart.empty")}</p>
        ) : (
          <PairedBarChart
            label={text("start.chart.title")}
            firstLabel={text("start.chart.firm")}
            tentativeLabel={text("start.chart.tentative")}
            secondLabel={text("start.chart.needed")}
            groups={weeks.map((w) => {
              const from = formatShortDay(w.startsOn);
              const to = formatShortDay(addDays(w.startsOn, 6));
              const week = weekTotals([w]);
              return {
                key: w.startsOn,
                // 11 jan: every label is a Monday.
                label: from.split(" ").slice(1).join(" "),
                first: week.firm,
                tentative: week.tentative,
                second: week.places,
                title: text("start.chart.bar", { from, to, needed: week.places, firm: week.firm, tentative: week.tentative, open: week.open }),
                detail: {
                  title: text("common.period", { from, to }),
                  rows: [
                    { label: text("start.chart.places"), value: week.places },
                    { label: text("start.chart.firm"), value: week.firm },
                    { label: text("start.chart.tentative"), value: week.tentative },
                    { label: text("start.chart.open"), value: week.open },
                  ],
                },
              };
            })}
          />
        )}
        <dl className="m-0 grid grid-cols-4 gap-3 border-t border-border-subtle pt-3">
          {(["places", "firm", "tentative", "open"] as const).map((key) => (
            <div key={key} data-occupancy={key} className="min-w-0">
              <dt className="text-[12px] leading-4 text-text-secondary">{text(`start.chart.${key}` as const)}</dt>
              <dd className="m-0 text-[17px] leading-6 font-semibold tabular-nums">{totals[key]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </StartCard>
  );
}

export function StartUpcoming({ figures }: { figures: StartFigures }) {
  const text = useText();
  const [show, setShow] = useState("places");
  return (
    <StartCard
      name="upcoming"
      title={text("start.upcoming.title")}
      tip={<HelpTip text={text("start.upcoming.tip")} article="woordenlijst" />}
      action={
        <Select
          name="start-show"
          size="sm"
          label={text("start.upcoming.show")}
          value={show}
          onChange={setShow}
          options={(["places", "dossiers"] as const).map((value) => ({ value, label: text(`start.upcoming.show.${value}` as const) }))}
        />
      }
      footer={
        <>
          <Link
            to={href("projects")}
            className={cx("rounded-sm text-[13px] font-medium text-interactive no-underline hover:text-interactive-hover", focusRing)}
          >
            {text("start.upcoming.all")}
          </Link>
          <span className="text-[12px] text-text-muted tabular-nums">{text("start.upcoming.count", { count: figures.running })}</span>
        </>
      }
    >
      {figures.upcoming.length === 0 ? (
        <p className="m-0 px-4 py-4 text-[14px] leading-5 text-text-secondary">{text("start.upcoming.empty")}</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {figures.upcoming.map((p) => {
            const [from, to] = [formatShortDay(p.startsOn), formatShortDay(p.endsOn)];
            const when = p.startsOn === p.endsOn ? from : text("common.period", { from, to });
            const bar =
              show === "dossiers"
                ? { firm: p.dossiersDone, total: p.dossiersTotal, label: text("start.upcoming.dossiers", { done: p.dossiersDone, total: p.dossiersTotal }) }
                : {
                    firm: p.firm,
                    tentative: p.filled - p.firm,
                    total: p.total,
                    label: text("start.upcoming.places", { filled: p.filled, total: p.total, firm: p.firm }),
                  };
            return (
              <li key={p.projectId} data-upcoming={p.projectId} className="@container border-b border-border-subtle last:border-b-0">
                <Link
                  to={href("projectRoles", { id: p.projectId })}
                  className={cx("flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 text-text-primary no-underline hover:bg-surface-sunken", focusRing)}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-[26px] flex-none place-items-center rounded-[7px] bg-interactive text-[10px] font-semibold text-on-interactive"
                  >
                    {initials(p.name)}
                  </span>
                  {/* In a narrow card the name keeps the first line for itself, the stand and the bar go below it. */}
                  <span className="flex min-w-0 flex-[1_1_calc(100%-3rem)] flex-col @md:flex-1">
                    <span className="truncate text-[14px] leading-5 font-medium">{p.name}</span>
                    <span className="truncate text-[12px] leading-4 text-text-secondary">{[when, p.city].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="ml-[38px] flex-none @md:ml-0">
                    <ProjectStand {...p} />
                  </span>
                  <span className="ml-auto w-[152px] flex-none text-right">
                    {bar.total > 0 ? (
                      <FillTrack {...bar} />
                    ) : (
                      <span className="text-[12px] text-text-muted">{text(show === "dossiers" ? "start.upcoming.noDossiers" : "start.upcoming.noShifts")}</span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </StartCard>
  );
}
