import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import type { TextKey } from "~/core/i18n/resources";
import { FeatureCard } from "~/site/blocks/FeatureCard";
import { type FeatureAnchor, featureHref } from "~/site/anchors";

// Six cards, each with a small picture drawn in code, each to its part on A3 (A01 3.6). The pictures
// are shapes only: a chip, a line, a ring. No words, so nothing in them escapes TEKSTEN.
const chip = "inline-flex h-[18px] items-center rounded-[5px] bg-interactive-subtle px-2";
const mark = "block h-1 w-5 rounded-full bg-interactive";
const line = "h-1.5 rounded-full bg-border-default";

function Chip() {
  return (
    <span className={chip}>
      <span className={mark} />
    </span>
  );
}

const pictures: Record<string, ReactNode> = {
  passport: (
    <>
      <Chip />
      <Chip />
      <span className={`${line} flex-1`} />
    </>
  ),
  terms: (
    <>
      <span className={`${line} w-2/5`} />
      <span className={`${line} w-1/4`} />
      <span className="ml-auto size-6 rounded-full border-2 border-interactive" />
    </>
  ),
  inquiry: (
    <>
      <span className={`${line} w-1/3`} />
      <Chip />
      <span className={`${line} w-1/4`} />
      <Chip />
    </>
  ),
  abroad: (
    <>
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <span key={index} className="h-4 w-6 rounded-[3px] border border-interactive bg-interactive-subtle" />
      ))}
    </>
  ),
  chain: (
    <>
      <span className="size-5 rounded-full border-2 border-interactive" />
      <span className="h-0.5 w-6 bg-border-strong" />
      <span className="size-5 rounded-full border-2 border-interactive" />
      <span className="h-0.5 w-6 bg-border-strong" />
      <span className="size-5 rounded-full bg-interactive" />
    </>
  ),
  documents: (
    <>
      <span className="h-12 w-9 rounded-[4px] border border-border-default bg-surface-raised" />
      <span className={`${line} w-1/3`} />
      <Chip />
    </>
  ),
};

const cards: Array<{ key: string; anchor: FeatureAnchor; title: TextKey; body: TextKey }> = [
  { key: "passport", anchor: "passport", title: "site.home.more.passport.title", body: "site.home.more.passport.body" },
  { key: "terms", anchor: "terms", title: "site.home.more.terms.title", body: "site.home.more.terms.body" },
  { key: "inquiry", anchor: "inquiry", title: "site.home.more.inquiry.title", body: "site.home.more.inquiry.body" },
  { key: "abroad", anchor: "abroad", title: "site.home.more.abroad.title", body: "site.home.more.abroad.body" },
  { key: "chain", anchor: "chain", title: "site.home.more.chain.title", body: "site.home.more.chain.body" },
  { key: "documents", anchor: "documents", title: "site.home.more.documents.title", body: "site.home.more.documents.body" },
];

export function MoreCards() {
  const text = useText();
  return (
    <>
      {cards.map((card) => (
        <FeatureCard key={card.key} title={text(card.title)} body={text(card.body)} media={pictures[card.key]} href={featureHref(card.anchor)} />
      ))}
    </>
  );
}
