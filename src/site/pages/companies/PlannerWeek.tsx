import { Bell } from "lucide-react";
import { type CSSProperties, useRef } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { Reveal } from "~/site/blocks/Reveal";
import { ScrollStory } from "~/site/blocks/ScrollStory";
import { useEntryShare } from "~/site/blocks/play";
import { SCROLL_QUERY, clamp } from "~/site/blocks/storyMotion";
import { useMediaQuery } from "~/site/motion";
import { eH2, eLead } from "~/site/blocks/heading";
import { TourWindow } from "~/site/pages/home/TourWindow";
import { week } from "./fixtures";

type Text = ReturnType<typeof useText>;

function noteText(text: Text, note: (typeof week.notes)[number]): string {
  switch (note.kind) {
    case "yes":
      return text("site.companies.week.note.yes", { name: note.name, days: note.days });
    case "crew":
      return text("site.companies.week.note.crew", { supplier: note.supplier, count: note.count });
    case "hold":
      return text("site.companies.week.note.hold", { name: note.name, until: note.until });
    case "signed":
      return text("site.companies.week.note.signed", { name: note.name });
  }
}

/** The moment of the week at a share of the run. */
function momentAt(p: number): number {
  let index = 0;
  week.moments.forEach((moment, at) => {
    if (p >= moment.at) index = at;
  });
  return index;
}

/**
 * Een week met Festival Zuid (A11 3.3): from Monday morning to Friday afternoon. On a large screen the week
 * stays in view while you scroll: the moment on the left moves on with the notifications of the week under it,
 * and the window of the project builds up its tab. Otherwise every moment stands under the other with its
 * window in the end state, and builds up when it comes into view.
 */
export function PlannerWeek() {
  const text = useText();
  return (
    <ScrollStory id="week" labelledBy="week-title" run="330vh" line>
      {({ live, p }) => (live ? <Live p={p} text={text} /> : <Still text={text} />)}
    </ScrollStory>
  );
}

function Head({ text }: { text: Text }) {
  return (
    <div className="mb-[clamp(1.5rem,3vw,2.5rem)] max-w-[40rem]">
      <h2 id="week-title" className={eH2}>
        {text("site.companies.week.title")}
      </h2>
      <p className={eLead}>{text("site.companies.week.lead")}</p>
    </div>
  );
}

function Live({ p, text }: { p: number; text: Text }) {
  const now = momentAt(p);
  const pane = week.moments[now]!.pane;
  const ps = week.panes.map(([from, to]) => clamp((p - from) / (to - from)));
  const arrived = week.notes.filter((note) => p >= note.at);
  return (
    <div data-week="live">
      <Head text={text} />
      <div className="grid items-start gap-[clamp(2rem,5vw,4.5rem)] grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <ol className="relative m-0 list-none p-0">
            <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-border-subtle" />
            <span aria-hidden="true" className="absolute top-2 left-[7px] w-px bg-interactive" style={{ height: `calc((100% - 1rem) * ${clamp(p / 0.9)})` }} />
            {week.moments.map((moment, index) => (
              <li
                key={moment.n}
                data-moment={moment.n}
                data-current={index === now ? "" : undefined}
                className={cx("relative pb-4 pl-8 transition-opacity duration-300 last:pb-0", index === now ? "opacity-100" : "opacity-45")}
              >
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute top-[5px] left-0 size-[15px] rounded-full ring-2 transition-colors duration-300",
                    index <= now ? "bg-interactive ring-interactive-subtle" : "bg-surface ring-border-default",
                  )}
                />
                <small className="block text-[12.5px] font-semibold text-text-muted">{text(`site.companies.week.${moment.n}.when` as TextKey)}</small>
                <h3 className="m-0 text-[17px] leading-6 font-semibold">{text(`site.companies.week.${moment.n}.title` as TextKey)}</h3>
              </li>
            ))}
          </ol>
          <div className="mt-6 grid">
            {week.moments.map((moment, index) => (
              <p
                key={moment.n}
                aria-hidden={index !== now}
                className={cx(
                  "col-start-1 row-start-1 m-0 max-w-[44ch] text-[16.5px] leading-[1.6] text-text-secondary transition-[opacity,translate] duration-400",
                  index === now ? "translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0",
                )}
              >
                {text(`site.companies.week.${moment.n}.body` as TextKey)}
              </p>
            ))}
          </div>
          <Notes text={text} arrived={arrived.length} />
        </div>
        <div className="min-w-0">
          <TourWindow index={pane} ps={ps} live />
        </div>
      </div>
    </div>
  );
}

/** The notifications of the week, in a fixed space so nothing moves when one comes in. */
function Notes({ text, arrived, only }: { text: Text; arrived: number; only?: number }) {
  return (
    <div aria-hidden="true" className="mt-6 max-w-[26rem] rounded-[16px] bg-surface p-3 ring-1 ring-border-subtle ring-inset">
      <p className="m-0 mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-text-muted">
        <Bell size={13} aria-hidden="true" />
        {text("site.companies.week.notes")}
      </p>
      <ul className="m-0 grid list-none gap-1 p-0">
        {week.notes.slice(0, only ?? week.notes.length).map((note, index) => (
          <li
            key={index}
            style={{ "--i": index } as CSSProperties}
            className={cx(
              "rounded-[10px] bg-surface-sunken px-2.5 py-1 text-[12.5px] leading-5 transition-[opacity,translate] duration-400",
              index < arrived ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0",
            )}
          >
            {noteText(text, note)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Standing still: every moment under the other. Its window builds up while it scrolls into view, or stands in its end state with less motion. */
function Still({ text }: { text: Text }) {
  return (
    <div data-week="still">
      <Head text={text} />
      <ol className="m-0 list-none p-0">
        {week.moments.map((moment) => (
          <StillMoment key={moment.n} moment={moment} text={text} />
        ))}
      </ol>
    </div>
  );
}

function StillMoment({ moment, text }: { moment: (typeof week.moments)[number]; text: Text }) {
  const ref = useRef<HTMLDivElement>(null);
  const moves = useMediaQuery(SCROLL_QUERY);
  const share = useEntryShare(ref, moves);
  const ps = [1, 1, 1, 1].map((done, at) => (at === moment.pane ? share : done));
  return (
    <li data-moment={moment.n} className="mt-[clamp(2.5rem,7vw,4rem)] first:mt-0">
      <Reveal>
        <small className="block text-[12.5px] font-semibold text-interactive">{text(`site.companies.week.${moment.n}.when` as TextKey)}</small>
        <h3 className="m-0 mt-1 mb-2 text-[clamp(1.35rem,2.2vw,1.8rem)] leading-[1.2] font-semibold tracking-[-0.01em]">
          {text(`site.companies.week.${moment.n}.title` as TextKey)}
        </h3>
        <p className="m-0 mb-5 max-w-[46ch] text-[16px] leading-[1.6] text-text-secondary">{text(`site.companies.week.${moment.n}.body` as TextKey)}</p>
      </Reveal>
      <div ref={ref}>
        {moment.n === 3 ? <Notes text={text} arrived={moves ? Math.round(share * 3) : 3} only={3} /> : <TourWindow index={moment.pane} ps={ps} live={moves} />}
      </div>
    </li>
  );
}
