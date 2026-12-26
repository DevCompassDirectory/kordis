// A part of the panel of a medewerker (J6 4): a heading of 14 semibold with, when you may, its button on the right,
// and what belongs to it under it. The same for every part, so the headings and the buttons line up.
import type { ReactNode } from "react";

export function PanelPart({
  title,
  action,
  children,
  ...data
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
} & Record<`data-${string}`, string>) {
  return (
    <section {...data} className="flex flex-col gap-2">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h3 className="m-0 text-[14px] leading-5 font-semibold text-text-primary">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}
