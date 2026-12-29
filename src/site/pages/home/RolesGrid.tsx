import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { eH3 } from "~/site/blocks/heading";
import { Section, SectionColumn } from "~/site/blocks/Section";

const icons: Record<"planner" | "worker" | "crew" | "staff", ReactNode> = {
  planner: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  worker: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  crew: (
    <>
      <circle cx="8" cy="9" r="3" />
      <circle cx="16" cy="9" r="3" />
      <path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0" />
    </>
  ),
  staff: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </>
  ),
};

/** Iedereen ziet zijn eigen deel (#wie, a-roles): the planner, a zzp'er, someone with his own crew, your own staff. */
export function RolesGrid() {
  const text = useText();
  return (
    <Section layout="roles" id="wie" line title={text("site.home.roles.title")} lead={text("site.home.roles.lead")}>
      {(Object.keys(icons) as Array<keyof typeof icons>).map((role) => (
        <SectionColumn key={role}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]">
            {icons[role]}
          </svg>
          <h3 className={eH3}>{text(`site.home.roles.${role}.title`)}</h3>
          <p>{text(`site.home.roles.${role}.body`)}</p>
        </SectionColumn>
      ))}
    </Section>
  );
}
