import type { LucideIcon } from "lucide-react";
import { Reveal } from "~/site/blocks/Reveal";

export interface IconCard {
  icon: LucideIcon;
  text: string;
}

/**
 * Short situations as cards with an icon (A11 3, Herken je dit?): one sentence each, no heading of
 * their own. Two in a row from 640 pixels, all four in a row from 1024.
 */
export function IconCards({ name, cards }: { name: string; cards: IconCard[] }) {
  return (
    <ul data-icon-cards={name} className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ icon: Icon, text }, index) => (
        <li key={index} className="flex">
          <Reveal className="flex w-full">
            <div className="flex w-full flex-col gap-4 rounded-xl border border-border-subtle bg-surface-raised p-5">
              <span aria-hidden="true" className="grid size-10 place-items-center rounded-[10px] bg-interactive-subtle text-interactive">
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <p className="m-0 text-[16px] leading-6">{text}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
