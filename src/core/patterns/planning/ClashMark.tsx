// A sign at a name when someone stands at the same time elsewhere, or his own agenda says busy (COMPONENTS 4.16).
// For the planner never a reason: without an own project only Bezet op deze tijd; with an own project its name.
// The variant planner has no prop for what clashes or from which agenda it comes (J2 8).
import "~/core/i18n/planning";
import { useText } from "~/core/i18n/useText";

export type ClashMarkProps =
  | { audience: "self"; what: string }
  | { audience: "planner"; ownProject?: { id: string; name: string } };

export function ClashMark(props: ClashMarkProps) {
  const text = useText();
  const words =
    props.audience === "self"
      ? props.what
      : props.ownProject
        ? text("status.slot.clash.ownProject", {
            project: props.ownProject.name,
          })
        : text("status.slot.clash.busy");
  return (
    <span
      data-clash={
        props.audience === "planner"
          ? props.ownProject
            ? "own_project"
            : "busy"
          : "self"
      }
      className="inline-flex items-center gap-1.5 text-[13px] leading-5 text-text-secondary"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="h-4 w-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path
          d="M5.5 2.5 2.5 5.5M2.5 2.5l3 3M8 3.5h5.5M8 8h5.5M2.5 12.5h11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        <span className="sr-only">{text("status.slot.clash")}: </span>
        {words}
      </span>
    </span>
  );
}
