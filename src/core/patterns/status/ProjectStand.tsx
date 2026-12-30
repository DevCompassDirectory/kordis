import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { InfoTip, Pill } from "~/core/ui";

export type Stand = "option" | "provisional" | "firm";

/** The stand of a project follows from two moments; it is never stored (OMBOUWPLAN C.2). */
export function projectStand(clientConfirmedAt: string | null, planningConfirmedAt: string | null): Stand {
  if (!clientConfirmedAt) return "option";
  return planningConfirmedAt ? "firm" : "provisional";
}

export interface ProjectStandProps {
  clientConfirmedAt: string | null;
  planningConfirmedAt: string | null;
  /** The ? with what it means. Not inside a link or a button. */
  tip?: boolean;
}

/** Optie, Voorlopig or Vast (O.42): purple or grey, never green or orange. */
export function ProjectStand({ clientConfirmedAt, planningConfirmedAt, tip = false }: ProjectStandProps) {
  const text = useText();
  const stand = projectStand(clientConfirmedAt, planningConfirmedAt);
  return (
    <span data-stand={stand} className="inline-flex flex-none items-center gap-1.5">
      <Pill tone={stand === "provisional" ? "neutral" : "brand"}>{text(`project.stand.${stand}`)}</Pill>
      {tip && <InfoTip text={text(`project.stand.${stand}.tip`)} />}
    </span>
  );
}
