import { useRef } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { eH2, eLead } from "~/site/blocks/heading";
import { useEntryShare } from "~/site/blocks/play";
import { Reveal } from "~/site/blocks/Reveal";
import { ScrollStory } from "~/site/blocks/ScrollStory";
import { SCROLL_QUERY, clamp } from "~/site/blocks/storyMotion";
import { useMediaQuery } from "~/site/motion";
import { requestStory } from "./fixtures";
import { RequestPane } from "./windows";

type Text = ReturnType<typeof useText>;
type Moment = (typeof requestStory.moments)[number];

const title = (n: number) => `site.crew.request.${n}.title` as TextKey;
const body = (n: number) => `site.crew.request.${n}.body` as TextKey;

function momentAt(p: number): number {
  let index = 0;
  requestStory.moments.forEach((moment, at) => {
    if (p >= moment.at) index = at;
  });
  return index;
}

/**
 * Een aanvraag van Dijkman (A13 3): from the request to a changed shift. On a large screen it stays in view while you
 * scroll: on the left the moment moves on, on the right Ilse sends names per shift, Dijkman chooses and a change
 * comes to her first. Otherwise the moments stand under each other, and the window builds up when it comes into
 * view; with less motion it stands in its end state.
 */
export function RequestStory() {
  const text = useText();
  return (
    <ScrollStory id="aanvraag" labelledBy="request-title" run="330vh" line>
      {({ live, p }) => (live ? <Live p={p} text={text} /> : <Still text={text} />)}
    </ScrollStory>
  );
}

function Head({ text }: { text: Text }) {
  return (
    <div className="mb-[clamp(1.5rem,3vw,2.25rem)] max-w-[34rem]">
      <h2 id="request-title" className={eH2}>
        {text("site.crew.request.title")}
      </h2>
      <p className={eLead}>{text("site.crew.request.lead")}</p>
    </div>
  );
}

function Live({ p, text }: { p: number; text: Text }) {
  const now = momentAt(p);
  return (
    <div data-request="live" className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] items-start gap-[clamp(2rem,5vw,4.5rem)]">
      <div className="min-w-0">
        <Head text={text} />
        <ol className="relative m-0 list-none p-0">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-border-subtle" />
          <span
            aria-hidden="true"
            className="absolute top-2 left-[7px] w-px bg-interactive"
            style={{ height: `calc((100% - 1rem) * ${clamp(p / requestStory.steps.changeOk)})` }}
          />
          {requestStory.moments.map((moment, index) => (
            <li
              key={moment.n}
              data-moment={moment.n}
              data-current={index === now ? "" : undefined}
              className={cx("relative pb-5 pl-8 transition-opacity duration-300 last:pb-0", index === now ? "opacity-100" : "opacity-45")}
            >
              <span
                aria-hidden="true"
                className={cx(
                  "absolute top-[5px] left-0 size-[15px] rounded-full ring-2 transition-colors duration-300",
                  index <= now ? "bg-interactive ring-interactive-subtle" : "bg-surface ring-border-default",
                )}
              />
              <h3 className="m-0 text-[17px] leading-6 font-semibold">{text(title(moment.n))}</h3>
              <div className={cx("grid transition-[grid-template-rows] duration-400", index === now ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <p
                  aria-hidden={index !== now}
                  className={cx(
                    "m-0 max-w-[44ch] overflow-hidden text-[15.5px] leading-[1.6] text-text-secondary transition-opacity duration-400",
                    index === now ? "pt-1 opacity-100" : "opacity-0",
                  )}
                >
                  {text(body(moment.n))}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="min-w-0">
        <RequestPane p={p} />
      </div>
    </div>
  );
}

/** Standing still: the moments under each other next to the window, which builds up when it scrolls into view. */
function Still({ text }: { text: Text }) {
  const ref = useRef<HTMLDivElement>(null);
  const moves = useMediaQuery(SCROLL_QUERY);
  const share = useEntryShare(ref, moves);
  return (
    <div data-request="still" className="grid items-start gap-[clamp(2rem,5vw,4rem)] min-[861px]:grid-cols-2">
      <div className="min-w-0">
        <Head text={text} />
        <ol className="m-0 list-none p-0">
          {requestStory.moments.map((moment: Moment, index) => (
            <li key={moment.n} data-moment={moment.n} className="mt-6 first:mt-0">
              <Reveal delay={index * 80}>
                <h3 className="m-0 mb-1 text-[18px] leading-6 font-semibold">{text(title(moment.n))}</h3>
                <p className="m-0 max-w-[46ch] text-[16px] leading-[1.6] text-text-secondary">{text(body(moment.n))}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
      <div ref={ref} className="min-w-0 min-[861px]:sticky min-[861px]:top-8">
        <RequestPane p={moves ? share : 1} />
      </div>
    </div>
  );
}
