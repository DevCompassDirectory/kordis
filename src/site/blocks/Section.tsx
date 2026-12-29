import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { body as bodyText, eH1, eH2, eLead, eNote, eText, h1, h2, kicker, lead as leadText } from "./heading";
import { Reveal } from "./Reveal";

/** The builds of DESIGN-SITE 4, with split and split-reverse from COMPONENTS 7.2 for text with media. */
export type SectionLayout =
  | "hero"
  | "band"
  | "timeline"
  | "halves"
  | "quiet"
  | "cards"
  | "roadmap"
  | "doors"
  | "person"
  | "statement"
  | "split"
  | "split-reverse"
  | "spotlight"
  // The builds of E (OMBOUWPLAN B.6). The old ones above go in O.28, when the last page has moved to E.
  | "intro"
  | "intro-split"
  | "head"
  | "two"
  | "roles"
  | "board"
  | "end";

/** The builds of E: their order follows the rules of E in sectionOrderErrors. */
export const eLayouts: ReadonlySet<SectionLayout> = new Set(["intro", "intro-split", "head", "two", "roles", "board", "end"]);

export type SectionBackground = "plain" | "ink" | "sunken";

/** Every build has one background, so two blocks in a row can be checked on both. */
export const sectionBackground: Record<SectionLayout, SectionBackground> = {
  hero: "plain",
  band: "ink",
  timeline: "plain",
  halves: "sunken",
  quiet: "plain",
  cards: "plain",
  roadmap: "plain",
  doors: "plain",
  person: "sunken",
  statement: "plain",
  split: "plain",
  "split-reverse": "plain",
  spotlight: "sunken",
  intro: "plain",
  "intro-split": "plain",
  head: "plain",
  two: "plain",
  roles: "plain",
  board: "plain",
  end: "plain",
};

/** A block in the order of a page: the build, and for E whether it has a line above it and where its tint is. */
export type SectionBlock = SectionLayout | { layout: SectionLayout; line?: boolean; flip?: boolean; tint?: boolean };

/**
 * Two blocks in a row never have the same build or the same background (DESIGN-SITE 4). In E (B.6): never two
 * tints on the same side after each other, and never two sections without a line with the same build after
 * each other. This is a mistake in the page, not a choice: every page test runs this over its blocks.
 */
export function sectionOrderErrors(blocks: SectionBlock[]): string[] {
  const errors: string[] = [];
  const items = blocks.map((block) => (typeof block === "string" ? { layout: block } : block));
  items.forEach((item, index) => {
    const previous = items[index - 1];
    if (!previous) return;
    const { layout } = item;
    if (eLayouts.has(layout) || eLayouts.has(previous.layout)) {
      const tinted = (b: typeof item) => b.layout === "two" && b.tint !== false;
      if (tinted(previous) && tinted(item) && Boolean(previous.flip) === Boolean(item.flip)) {
        errors.push(`blocks ${index} and ${index + 1} both have their tint on the ${item.flip ? "left" : "right"}`);
      }
      if (previous.layout === layout && !previous.line && !item.line) {
        errors.push(`blocks ${index} and ${index + 1} are both ${layout} without a line`);
      }
      return;
    }
    if (previous.layout === layout) errors.push(`blocks ${index} and ${index + 1} are both ${layout}`);
    else if (sectionBackground[previous.layout] === sectionBackground[layout] && sectionBackground[layout] !== "plain") {
      errors.push(`blocks ${index} and ${index + 1} both have the background ${sectionBackground[layout]}`);
    }
  });
  return errors;
}

export interface SectionProps {
  layout: SectionLayout;
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  media?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  /** An anchor on the page. */
  id?: string;
  /** The title is only for a screen reader, as for a block that is a list under the opening. */
  titleHidden?: boolean;
  /** Right under the title of the opening, such as the stage of a module that is not there yet. */
  badge?: ReactNode;
  /** Full width under the text and the media of a split, such as the tiles of a module. */
  below?: ReactNode;
  /** In a split: the text at the top and in view while the media scrolls, as next to a form. */
  align?: "center" | "start";
  /** In the opening: on a phone the media comes after the text, as a form after what it is for. */
  mediaLast?: boolean;
  /** E: a thin line above the section (a-line). */
  line?: boolean;
  /** E, in two: the media on the left and the text on the right. */
  flip?: boolean;
  /** E, in two and board: the tint behind the example, lila or warm. Off only for a media that is not an example. */
  tint?: "lila" | "warm" | false;
  /** E, in the opening: the title in lines that each stand on their own line from 860. */
  titleLines?: string[];
  /** E: a small line under the actions, such as Gratis voor zzp'ers. */
  note?: ReactNode;
  /** E, in two and board: the caption under the example. Without it: Voorbeeld. */
  caption?: string;
}

const backgrounds: Record<SectionBackground, string> = {
  plain: "",
  ink: "bg-ink text-ink-text",
  sunken: "border-y border-border-subtle bg-surface-sunken",
};

/** The width of the site and its side room, the same as the header and the footer. Every page uses it. */
export const pageWrap = "mx-auto max-w-[1120px] px-6";
/** The width of E: 1200 with side room that grows with the screen (a-wrap). The header and footer follow in O.13. */
export const siteWrap = "mx-auto max-w-[1200px] px-[clamp(1.25rem,4.5vw,3.5rem)]";
const ePadding = "py-[clamp(4.5rem,9vw,8rem)]";
const tints = {
  lila: "bg-surface-tint ring-1 ring-inset ring-border-tint",
  warm: "bg-surface-tint-warm ring-1 ring-inset ring-border-subtle",
} as const;

function Title({ title, titleLines, className }: { title: string; titleLines?: string[]; className: string }) {
  if (!titleLines) return <h1 className={className}>{title}</h1>;
  return (
    <h1 className={className}>
      {titleLines.map((line, index) => (
        <span key={index} className="min-[861px]:block">
          {line}
          {index < titleLines.length - 1 ? " " : ""}
        </span>
      ))}
    </h1>
  );
}

/** The example of a section of E in its tint, always with the caption Voorbeeld (a-tint, a-cap). */
function Example({ media, tint, board, caption }: { media: ReactNode; tint: "lila" | "warm" | false; board?: boolean; caption?: string }) {
  const text = useText();
  if (!tint) return <>{media}</>;
  return (
    <figure className="m-0 min-w-0">
      <div
        data-tint={tint}
        className={cx(
          "rounded-[22px]",
          tints[tint],
          board ? "p-[clamp(12px,3vw,32px)]" : "p-[clamp(18px,4vw,44px)]",
        )}
      >
        {media}
      </div>
      <figcaption className="mt-3 text-[13px] leading-5 text-text-muted">{caption ?? text("site.example.caption")}</figcaption>
    </figure>
  );
}

/** A column of roles: E puts three or four next to each other with lines between them (a-roles). */
export function SectionColumn({ children }: { children: ReactNode }) {
  return (
    <article
      data-section-column=""
      className={cx(
        "border-t border-border-subtle pt-7 pb-2 first:border-t-0",
        "sm:[&:nth-child(2)]:border-t-0 sm:[&:nth-child(odd)]:mr-[26px] sm:[&:nth-child(odd)]:border-r sm:[&:nth-child(odd)]:pr-[26px]",
        "lg:border-t-0 lg:mr-[26px] lg:border-r lg:pr-[26px] lg:last:mr-0 lg:last:border-r-0 lg:last:pr-0",
        "[&_p]:m-0 [&_p]:text-[15.5px] [&_p]:leading-[1.6] [&_p]:text-text-secondary [&_svg]:mb-[18px] [&_svg]:size-6 [&_svg]:text-interactive",
      )}
    >
      {children}
    </article>
  );
}

/** The build of a section of E, or null for an old build. */
function eInner(props: SectionProps): ReactNode {
  const { layout, title, lead, media, actions, children, below, note, titleLines } = props;
  const tint = props.tint ?? "lila";
  const head = (max: string) =>
    props.titleHidden ? (
      <h2 className="sr-only">{title}</h2>
    ) : (
      <>
        <h2 className={cx(eH2, max)}>{title}</h2>
        {lead && <div className={cx(eText, "max-w-[52ch]")}>{lead}</div>}
      </>
    );
  switch (layout) {
    case "intro":
      return (
        <div className={cx(siteWrap, "flex flex-col items-start pt-[clamp(2.5rem,6.5vw,5.5rem)] min-[861px]:items-center min-[861px]:text-center")}>
          <Title title={title} titleLines={titleLines} className={cx(eH1, "max-w-[22ch]")} />
          {props.badge && <div className="mt-4">{props.badge}</div>}
          {lead && <div className={cx(eLead, "mt-6 max-w-[58ch]")}>{lead}</div>}
          {actions && <div className="mt-[30px] flex flex-wrap gap-3 min-[861px]:justify-center">{actions}</div>}
          {note && <p className={eNote}>{note}</p>}
          {media && <div className="mt-[clamp(2.75rem,5vw,4.5rem)] w-full text-left">{media}</div>}
          {children}
        </div>
      );
    case "intro-split":
      return (
        <div className={siteWrap}>
          <div className="grid items-start gap-y-[clamp(1.5rem,3vw,2.25rem)] pt-[clamp(2.5rem,6.5vw,5.5rem)] min-[861px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] min-[861px]:gap-x-[clamp(1.5rem,5vw,5rem)]">
            <div className="min-[861px]:col-span-2">
              <Title title={title} titleLines={titleLines} className={eH1} />
              {props.badge && <div className="mt-4">{props.badge}</div>}
            </div>
            {lead && <div className={cx(eLead, "max-w-[46ch]")}>{lead}</div>}
            {(actions || note) && (
              <div className="flex flex-col items-start min-[861px]:items-end min-[861px]:text-right">
                {actions && <div className="flex flex-wrap gap-3 min-[861px]:justify-end">{actions}</div>}
                {note && <p className={eNote}>{note}</p>}
              </div>
            )}
          </div>
          {media && <div className="mt-[clamp(2.75rem,5vw,4.5rem)]">{media}</div>}
          {children}
        </div>
      );
    case "head":
      return (
        <div className={siteWrap}>
          <div className="mb-[clamp(2rem,4vw,3.25rem)] max-w-[40rem]">{head("")}</div>
          {children}
        </div>
      );
    case "two":
      return (
        <div className={siteWrap}>
          <div
            data-flip={props.flip ? "" : undefined}
            className="grid items-center gap-[clamp(2rem,6vw,6rem)] min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]"
          >
            <div className={cx("min-w-0", props.flip && "min-[861px]:order-2")}>
              {head("max-w-[16ch]")}
              {actions && <div className="mt-[26px] flex flex-wrap gap-3">{actions}</div>}
              {children}
            </div>
            {media && <Example media={media} tint={tint} caption={props.caption} />}
          </div>
          {below && <div className="mt-14">{below}</div>}
        </div>
      );
    case "roles":
      return (
        <div className={siteWrap}>
          <div className="mb-[clamp(2rem,4vw,3.25rem)] max-w-[40rem]">{head("")}</div>
          <div data-roles="" className="grid border-t border-border-subtle sm:grid-cols-2 lg:grid-cols-4">
            {children}
          </div>
        </div>
      );
    case "board":
      return (
        <div className={siteWrap}>
          <div className="mb-[clamp(2rem,4vw,3.25rem)] max-w-[40rem]">{head("")}</div>
          {media && <Example media={media} tint={tint} caption={props.caption} board />}
          {children}
        </div>
      );
    case "end":
      return (
        <div className={cx(siteWrap, "text-center")}>
          <div className="mx-auto max-w-[40rem]">
            <h2 className={cx(eH2, "text-[clamp(2.2rem,4.4vw,3.6rem)]")}>{title}</h2>
            {lead && <div className={cx(eLead, "mx-auto mb-[30px] text-[clamp(1.05rem,1.25vw,1.18rem)]")}>{lead}</div>}
            {actions && <div className="flex flex-wrap justify-center gap-3">{actions}</div>}
            {children}
          </div>
          {below && (
            <div
              data-made=""
              className="mx-auto mt-[clamp(4rem,8vw,6.5rem)] max-w-[40rem] border-t border-border-subtle pt-[30px] [&_p]:text-[15.5px] [&_p]:text-text-secondary"
            >
              {below}
            </div>
          )}
        </div>
      );
    default:
      return null;
  }
}
const wrap = pageWrap;

function Head({
  layout,
  eyebrow,
  title,
  lead,
  actions,
  titleHidden,
}: Pick<SectionProps, "layout" | "eyebrow" | "title" | "lead" | "actions" | "titleHidden">) {
  const ink = layout === "band";
  const Heading = layout === "hero" ? "h1" : "h2";
  if (titleHidden) return <Heading className="sr-only">{title}</Heading>;
  return (
    <>
      {eyebrow && <p className={cx(kicker, ink && "text-ink-accent")}>{eyebrow}</p>}
      <Heading className={cx(layout === "hero" ? h1 : h2, ink && "text-ink-text")}>{title}</Heading>
      {lead && <div className={cx(leadText, layout === "hero" && "mt-[22px] max-w-[33em] text-[19px]", ink && "text-ink-muted")}>{lead}</div>}
      {actions && <div className="mt-[30px] flex flex-wrap gap-3">{actions}</div>}
    </>
  );
}

/** The title in two tints: the first sentence, and the rest muted (DESIGN-SITE 4, Rustig). */
function QuietTitle({ title }: { title: string }) {
  const split = title.indexOf(". ");
  if (split === -1) return <>{title}</>;
  return (
    <>
      {title.slice(0, split + 1)} <span className="text-text-muted">{title.slice(split + 2)}</span>
    </>
  );
}

/** The amount in the sentence of Een zin, in the brand colour (DESIGN-SITE 4). */
function AmountTitle({ title }: { title: string }) {
  const match = /€\s?[\d.,]+/.exec(title);
  if (!match) return <>{title}</>;
  return (
    <>
      {title.slice(0, match.index)}
      <span className="text-interactive">{match[0]}</span>
      {title.slice(match.index + match[0].length)}
    </>
  );
}

/**
 * A block of the site (COMPONENTS 7.2, DESIGN-SITE 4). The build decides the layout and the
 * background; the content is the page's. Every block but the opening appears on scrolling.
 */
export function Section(props: SectionProps) {
  const { layout, eyebrow, title, lead, media, actions, children, id, below } = props;
  if (eLayouts.has(layout)) {
    const opening = layout === "intro" || layout === "intro-split";
    const inner = eInner(props);
    return (
      <section
        id={id}
        data-layout={layout}
        data-line={props.line ? "" : undefined}
        className={cx(
          opening ? "pb-[clamp(3.5rem,7vw,6rem)]" : ePadding,
          props.line && "border-t border-border-subtle",
        )}
      >
        {opening ? inner : <Reveal>{inner}</Reveal>}
      </section>
    );
  }
  const background = sectionBackground[layout];
  const padding = layout === "hero" ? "pt-11 pb-14 md:pt-[72px] md:pb-20" : layout === "quiet" ? "py-[60px] md:py-[104px]" : "py-[60px] md:py-[88px]";

  let inner: ReactNode;
  switch (layout) {
    case "hero":
      // On a phone the example comes right after the title, so it is in view without scrolling (A01
      // 8). From 820 pixels it stands on the right, next to the whole text.
      inner = (
        <div className={cx(wrap, "grid items-center gap-x-14 gap-y-9", Boolean(media) && "md:grid-cols-[1.02fr_1fr] md:grid-rows-[auto_auto]")}>
          <div className="min-w-0 md:self-end">
            {eyebrow && <p className={kicker}>{eyebrow}</p>}
            <h1 className={h1}>{title}</h1>
            {props.badge && <div className="mt-4">{props.badge}</div>}
          </div>
          {media && (
            <div
              data-hero-media=""
              className={cx("min-w-0 md:col-start-2 md:row-span-2 md:row-start-1", props.mediaLast && "order-last md:order-none")}
            >
              {media}
            </div>
          )}
          {/* Without media the opening is one column, so no empty half stands on the right. */}
          <div className={cx("min-w-0", media ? "md:-mt-9 md:self-start" : "-mt-9")}>
            {lead && <div className={cx(leadText, "mt-0 max-w-[33em] text-[19px]", media ? "md:mt-[22px]" : "mt-[22px]")}>{lead}</div>}
            {actions && <div className="mt-[30px] flex flex-wrap gap-3">{actions}</div>}
            {children}
          </div>
        </div>
      );
      break;
    case "split":
    case "split-reverse":
    case "spotlight":
      inner = (
        <div className={wrap}>
          <div
            className={cx(
              "grid gap-9 md:gap-14",
              props.align === "start" ? "items-start" : "items-center",
              Boolean(media) && "md:grid-cols-[1.02fr_1fr]",
            )}
          >
            <div className={cx("min-w-0", layout === "split-reverse" && "md:order-2", props.align === "start" && "md:sticky md:top-28")}>
              <Head {...props} />
              {children}
            </div>
            {media && <div className="min-w-0">{media}</div>}
          </div>
          {below && <div className="mt-14">{below}</div>}
        </div>
      );
      break;
    case "quiet":
      inner = (
        <div className={cx(wrap, "text-center")}>
          <h2 className={cx(h2, "text-[clamp(32px,5vw,56px)] tracking-[-0.035em]")}>
            <QuietTitle title={title} />
          </h2>
          {lead && <div className={cx(leadText, "mx-auto mt-[22px] max-w-[36em]")}>{lead}</div>}
          {children}
        </div>
      );
      break;
    case "statement":
      inner = (
        <div className={cx(wrap, "text-center")}>
          <h2 className={h2}>
            <AmountTitle title={title} />
          </h2>
          {lead && <div className={cx(leadText, "mx-auto max-w-[36em] text-[17px]")}>{lead}</div>}
          {actions && <div className="mt-[22px] flex flex-wrap justify-center gap-3">{actions}</div>}
          {children}
        </div>
      );
      break;
    case "cards":
      inner = (
        <div className={wrap}>
          <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
            <div>
              {eyebrow && <p className={kicker}>{eyebrow}</p>}
              <h2 className={cx(h2, props.titleHidden && "sr-only")}>{title}</h2>
              {lead && <div className={leadText}>{lead}</div>}
            </div>
            {actions}
          </div>
          <div className="grid gap-[18px] sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">{children}</div>
        </div>
      );
      break;
    case "halves":
      inner = (
        <div className={wrap}>
          <div className="mb-4 max-w-[40em]">
            <Head {...props} />
          </div>
          <div className="mt-7 grid items-stretch gap-7 md:grid-cols-2">{children}</div>
        </div>
      );
      break;
    case "doors":
      inner = (
        <div className={wrap}>
          <h2 className="sr-only">{title}</h2>
          <div className="grid gap-5 md:grid-cols-2">{children}</div>
        </div>
      );
      break;
    case "person":
      inner = (
        <div className={cx("mx-auto grid max-w-[900px] items-center gap-11 px-6", Boolean(media) && "sm:grid-cols-[200px_1fr]")}>
          {media && <div className="max-w-[160px] sm:max-w-none">{media}</div>}
          <div>
            {eyebrow && <p className={kicker}>{eyebrow}</p>}
            <h2 className={h2}>{title}</h2>
            {lead && <div className={cx(bodyText, "mt-3.5 text-[17px]")}>{lead}</div>}
            {children}
          </div>
        </div>
      );
      break;
    case "band":
      // A band with facts under it starts on the left; a band with only a title, a line and an action
      // is the closing of a page, in the middle.
      inner = children ? (
        <div className={wrap}>
          <div className="max-w-[42em]">
            <Head {...props} />
          </div>
          {children}
        </div>
      ) : (
        <div className={cx(wrap, "text-center")}>
          <div className="mx-auto max-w-[36em] [&>div:last-child]:justify-center">
            <Head {...props} />
          </div>
        </div>
      );
      break;
    case "timeline":
    case "roadmap":
      inner = (
        <div className={wrap}>
          <div className={cx("max-w-[42em]", !props.titleHidden && "mb-12")}>
            <Head {...props} />
          </div>
          {children}
        </div>
      );
      break;
  }

  return (
    <section id={id} data-layout={layout} data-background={background} className={cx(backgrounds[background], padding)}>
      {layout === "hero" ? inner : <Reveal>{inner}</Reveal>}
    </section>
  );
}
