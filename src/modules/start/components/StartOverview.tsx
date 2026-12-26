// The figures of the Startpunt (E1, D.7c), as docs/ontwerp/proef-startpunt.html: a banner for the place that
// asks for attention first, four numbers, Bezetting per week, and Komende projecten. All from start_figures,
// in the same count as Inhuur. A number counts, it never judges: purple and the accents, never green or orange.
// Nowhere a price or an outcome.
import { CalendarRange, FileSignature, FolderOpen, Users } from "lucide-react";
import { Link } from "react-router";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PairedBarChart, StatCard, StatRow } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Avatar, Button, cx, focusRing } from "~/core/ui";
import { type StartFigures, weekTotals } from "~/modules/start/start";

/** De plek die het eerst aandacht vraagt: het project met open plekken waarvan de eerste shift het dichtst bij is. */
export function StartBanner({ figures }: { figures: StartFigures }) {
  const text = useText();
  if (!figures.urgent) return null;
  return (
    <section
      data-start-banner=""
      aria-label={text("start.banner.open", {
        projectName: figures.urgent.name,
        count: figures.urgent.open,
      })}
      className="flex flex-wrap items-center gap-3 rounded-lg bg-linear-to-r from-interactive to-accent-pink-fg px-4 py-3 text-on-interactive shadow-sm"
    >
      <p className="m-0 min-w-0 flex-1 text-[14px] leading-5">
        <strong className="font-semibold">
          {text("start.banner.open", {
            projectName: figures.urgent.name,
            count: figures.urgent.open,
          })}
        </strong>{" "}
        {text("start.banner.body")}
      </p>
      <Button
        variant="inverse"
        size="sm"
        href={href("projectTeam", { id: figures.urgent.projectId })}
      >
        {text("start.banner.action")}
      </Button>
    </section>
  );
}

export function StartStats({
  figures,
  toSign,
}: {
  figures: StartFigures;
  toSign: number | null;
}) {
  const text = useText();
  return (
    <div aria-label={text("start.stat.label")} role="group">
      <StatRow>
        <StatCard
          label={text("start.stat.running")}
          value={String(figures.running)}
          note={
            figures.thisWeek > 0
              ? text("start.stat.running.note", { count: figures.thisWeek })
              : text("start.stat.running.none")
          }
          icon={<FolderOpen />}
          tone="brand"
          href={href("projects")}
        />
        <StatCard
          label={text("start.stat.open")}
          value={String(figures.openPlaces)}
          note={
            figures.openProjects > 0
              ? text("start.stat.open.note", { count: figures.openProjects })
              : text("start.stat.open.none")
          }
          icon={<Users />}
          tone="sky"
          href={
            figures.urgent
              ? href("projectTeam", { id: figures.urgent.projectId })
              : undefined
          }
        />
        <StatCard
          label={text("start.stat.dossiers")}
          value={String(figures.dossiersOpen)}
          note={text("start.stat.dossiers.note", {
            total: figures.dossiersTotal,
          })}
          icon={<CalendarRange />}
          tone="pink"
          href={href("dossiers")}
        />
        <StatCard
          label={text("start.stat.sign")}
          value={String(toSign ?? 0)}
          note={text("start.stat.sign.note")}
          icon={<FileSignature />}
          tone="lila"
          href={href("signing")}
        />
      </StatRow>
    </div>
  );
}

const card =
  "flex min-w-0 flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-raised shadow-sm";
const head =
  "flex min-h-12 items-center gap-3 border-b border-border-subtle px-4 py-2";
const title = "m-0 min-w-0 flex-1 truncate text-[14px] leading-5 font-semibold";

export function StartOccupancy({ figures }: { figures: StartFigures }) {
  const text = useText();
  const totals = weekTotals(figures);
  const empty = figures.weeks.every((w) => w.needed === 0);
  return (
    <section
      aria-labelledby="start-occupancy"
      data-start-occupancy=""
      className={card}
    >
      <header className={head}>
        <h2 id="start-occupancy" className={title}>
          {text("start.chart.title")}
        </h2>
        <span className="flex-none text-[12px] text-text-muted">
          {text("start.chart.period")}
        </span>
      </header>
      <div className="flex flex-col gap-4 p-4">
        {empty ? (
          <p className="m-0 text-[14px] leading-5 text-text-secondary">
            {text("start.chart.empty")}
          </p>
        ) : (
          <PairedBarChart
            label={text("start.chart.title")}
            firstLabel={text("start.chart.filled")}
            secondLabel={text("start.chart.needed")}
            groups={figures.weeks.map((w) => ({
              key: w.startsOn,
              label: text("start.chart.week", { week: w.week }),
              first: w.filled,
              second: w.needed,
              title: text("start.chart.bar", {
                week: w.week,
                filled: w.filled,
                needed: w.needed,
              }),
            }))}
          />
        )}
        <dl className="m-0 grid grid-cols-2 gap-3 border-t border-border-subtle pt-3 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
          {(
            [
              ["shifts", text("start.chart.shifts"), totals.shifts],
              ["filled", text("start.chart.filled"), totals.filled],
              ["open", text("start.chart.open"), totals.open],
              ["crew", text("start.chart.crew"), totals.crew],
            ] as const
          ).map(([key, label, value]) => (
            <div key={key} data-occupancy={key} className="min-w-0">
              <dt className="truncate text-[12px] leading-4 text-text-secondary">
                {label}
              </dt>
              <dd className="m-0 text-[17px] leading-6 font-semibold tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const tones = ["lila", "pink", "sky"] as const;

export function StartUpcoming({ figures }: { figures: StartFigures }) {
  const text = useText();
  return (
    <section
      aria-labelledby="start-upcoming"
      data-start-upcoming=""
      className={card}
    >
      <header className={head}>
        <h2 id="start-upcoming" className={title}>
          {text("start.upcoming.title")}
        </h2>
      </header>
      {figures.upcoming.length === 0 ? (
        <p className="m-0 px-4 py-4 text-[14px] leading-5 text-text-secondary">
          {text("start.upcoming.empty")}
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {figures.upcoming.map((p, i) => {
            const share =
              p.total > 0
                ? Math.min(100, Math.round((p.filled / p.total) * 100))
                : 0;
            const when =
              p.startsOn === p.endsOn
                ? formatDay(p.startsOn)
                : text("common.period", {
                    from: formatDay(p.startsOn),
                    to: formatDay(p.endsOn),
                  });
            return (
              <li
                key={p.projectId}
                data-upcoming={p.projectId}
                className="border-b border-border-subtle last:border-b-0"
              >
                <Link
                  to={href("project", { id: p.projectId })}
                  className={cx(
                    "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 text-text-primary no-underline hover:bg-surface-sunken",
                    focusRing,
                  )}
                >
                  <Avatar
                    name={p.name}
                    size="sm"
                    tone={tones[i % tones.length]}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[14px] leading-5 font-medium">
                      {p.name}
                    </span>
                    <span className="truncate text-[12px] leading-4 text-text-secondary">
                      {[when, p.city].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  {p.total > 0 ? (
                    <span
                      className="flex items-center gap-3"
                      aria-label={text("start.upcoming.places", {
                        filled: p.filled,
                        total: p.total,
                      })}
                    >
                      <span
                        aria-hidden="true"
                        className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-surface-sunken sm:block"
                      >
                        <span
                          className="block h-full rounded-full bg-interactive"
                          style={{ width: `${share}%` }}
                        />
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-[13px] leading-5 font-medium tabular-nums"
                      >
                        {p.filled}/{p.total}
                      </span>
                    </span>
                  ) : (
                    <span className="text-[12px] text-text-muted">
                      {text("start.upcoming.noShifts")}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <footer className="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle px-4 py-2.5">
        <Link
          to={href("projects")}
          className={cx(
            "rounded-sm text-[13px] font-medium text-interactive no-underline hover:text-interactive-hover",
            focusRing,
          )}
        >
          {text("start.upcoming.all")}
        </Link>
        <span className="text-[12px] text-text-muted tabular-nums">
          {text("start.upcoming.count", { count: figures.running })}
        </span>
      </footer>
    </section>
  );
}
