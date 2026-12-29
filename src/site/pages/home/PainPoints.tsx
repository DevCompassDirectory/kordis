import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { Reveal } from "~/site/blocks/Reveal";
import { Section } from "~/site/blocks/Section";
import { AskChat, DoubleChat, SickChat } from "./PainChats";
import { TurnLine } from "./TurnLine";

function Pain({ title, body, flip, children }: { title: string; body: string; flip?: boolean; children: ReactNode }) {
  return (
    <div data-pain="" className="mt-[clamp(2.5rem,6vw,5rem)] grid items-center gap-[clamp(2rem,6vw,6rem)] first:mt-0 min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <Reveal className={cx("min-w-0", flip && "min-[861px]:order-2")}>
        <h3 className="m-0 mb-3 text-[clamp(1.45rem,2.4vw,2rem)] leading-[1.15] font-semibold tracking-[-0.01em]">{title}</h3>
        <p className="m-0 max-w-[48ch] text-[16.5px] leading-[1.6] text-text-secondary">{body}</p>
      </Reveal>
      {children}
    </div>
  );
}

/**
 * Herken je dit? (#herken, f-pains): three moments where planning costs time now, each with a chat that
 * plays when it comes into view, and then the line Met Kordis staat het op een plek.
 */
export function PainPoints() {
  const text = useText();
  return (
    <Section layout="head" id="herken" title={text("site.home.pains.title")} lead={text("site.home.pains.lead")}>
      <p className="sr-only">{text("site.home.pains.chats")}</p>
      <Pain title={text("site.home.pains.ask.title")} body={text("site.home.pains.ask.body")}>
        <AskChat />
      </Pain>
      <Pain flip title={text("site.home.pains.double.title")} body={text("site.home.pains.double.body")}>
        <DoubleChat />
      </Pain>
      <Pain title={text("site.home.pains.sick.title")} body={text("site.home.pains.sick.body")}>
        <SickChat />
      </Pain>
      <TurnLine />
    </Section>
  );
}
