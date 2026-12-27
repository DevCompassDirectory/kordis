// One person on a place (J2 3, D.7b): the initials, the name, how he comes (eigen personeel, zzp'er or via a
// supplier), his stand as a label, a sign when a required certificate is missing and a sign at a clash. Crew of a
// supplier never gets a sign for a clash. On the right Herinner for an invitation without an answer, and the menu
// with Plek leegmaken and, for someone with more roles on the project, Rol op deze shift. A place of crew has Plek
// intrekken and Aanvraag intrekken instead (J2 4), for whoever may ask crew. Never an outcome of a dossier or a price.
import "~/core/i18n/ask";
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, ClashMark, statusChipKey } from "~/core/patterns";
import type { SlotState } from "~/core/status/slot";
import { Avatar, Button, Dropdown, Pill } from "~/core/ui";
import { personSlot, type TeamPerson } from "~/modules/projects/team";

export interface SlotRowProps {
  person: TeamPerson;
  canEdit: boolean;
  /** More than one role on the project: Rol op deze shift. */
  canChooseRole: boolean;
  onClear: () => void;
  onRole: () => void;
  /** An invitation without an answer: Herinner (J2 3). */
  onRemind?: () => void;
  /** A place of crew: the supplier, and the withdraws when he may ask crew. */
  crew?: {
    supplierName: string;
    onWithdraw?: () => void;
    onWithdrawRequest?: () => void;
    /** A name of the supplier back, without akkoord it stood on the place (U.7). */
    onReturn?: () => void;
  };
}

/** The colour of the label: purple for who stands, sky for who is asked, lila for crew. Never green or orange. */
const tone: Record<SlotState, "brand" | "sky" | "lila" | "neutral"> = {
  open: "neutral",
  invited: "sky",
  inquired: "sky",
  requested: "sky",
  awaiting_times: "sky",
  employee: "brand",
  accepted: "brand",
  crew: "lila",
  crew_change: "lila",
  signed_off: "neutral",
};

export function SlotRow({
  person,
  canEdit,
  canChooseRole,
  onClear,
  onRole,
  onRemind,
  crew,
}: SlotRowProps) {
  const text = useText();
  const state = personSlot(person);
  if (!state) return null;
  const items = [
    ...(canChooseRole && person.kind !== "crew"
      ? [{ label: text("team.slot.role"), onSelect: onRole }]
      : []),
    ...(person.kind !== "crew"
      ? [{ label: text("team.clear"), onSelect: onClear, danger: true }]
      : []),
    ...(person.kind === "crew" && crew?.onReturn && person.name
      ? [{ label: text("ask.approve.return"), onSelect: crew.onReturn }]
      : []),
    ...(person.kind === "crew" && crew?.onWithdraw
      ? [
          {
            label: text("team.crew.cancelSlot"),
            onSelect: crew.onWithdraw,
            danger: true,
          },
        ]
      : []),
    ...(person.kind === "crew" && crew?.onWithdrawRequest
      ? [
          {
            label: text("team.crew.cancelRequest"),
            onSelect: crew.onWithdrawRequest,
            danger: true,
          },
        ]
      : []),
  ];
  const name =
    person.name ??
    (person.kind === "crew" && crew
      ? crew.supplierName
      : text("hire.chain.someone"));
  const how =
    person.kind === "employee"
      ? text("team.person.employee")
      : person.kind === "booking"
        ? person.via
          ? text("team.person.via", { name: person.via })
          : text("team.person.booking")
        : crew
          ? text("team.person.crew", { supplier: crew.supplierName })
          : null;
  const remind =
    canEdit && onRemind && person.kind === "booking" && state === "invited";
  return (
    <li
      data-slot={state}
      data-person={person.id}
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
    >
      <Avatar
        name={name}
        size="sm"
        tone={
          person.kind === "crew"
            ? "lila"
            : person.kind === "employee"
              ? "pink"
              : "sky"
        }
      />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[14px] leading-5 font-medium text-text-primary">
          {name}
        </span>
        {how && (
          <span className="truncate text-[12px] leading-4 text-text-secondary">
            {how}
          </span>
        )}
        {/* A zzp'er is confirmed once his dossier is afgerond (P.24): the place says so. */}
        {person.waitingDossier && (
          <span
            data-waiting-dossier=""
            className="truncate text-[12px] leading-4 text-text-secondary"
          >
            {text("team.person.waitingDossier")}
          </span>
        )}
        {(person.missing === true ||
          (person.kind !== "crew" && person.clash)) && (
          <span className="mt-1 flex flex-wrap gap-2">
            {person.missing === true && (
              <CertificateFlag state="missing">
                {text("status.slot.missing")}
              </CertificateFlag>
            )}
            {person.kind !== "crew" && person.clash && (
              <ClashMark
                audience="planner"
                ownProject={
                  person.clash.kind === "own_project"
                    ? {
                        id: person.clash.projectId,
                        name: person.clash.projectName,
                      }
                    : undefined
                }
              />
            )}
          </span>
        )}
      </span>
      <span className="col-start-2 flex flex-wrap items-center gap-2 sm:col-start-3 sm:justify-end">
        <span data-status={`slot.${state}`}>
          <Pill tone={tone[state]}>
            {state === "crew"
              ? text("team.person.crewState")
              : text(statusChipKey({ kind: "slot", state }))}
          </Pill>
        </span>
        {remind && (
          <Button size="sm" onClick={onRemind}>
            {text("team.remind")}
          </Button>
        )}
        {canEdit && items.length > 0 && (
          <Dropdown
            align="end"
            trigger={
              <>
                <span aria-hidden="true" className="text-[16px] leading-none">
                  ⋯
                </span>
                <span className="sr-only">{text("team.slot.menu")}</span>
              </>
            }
            buttonClassName={menuButton}
            items={items}
          />
        )}
      </span>
    </li>
  );
}

/** The ⋯ of a row: quiet, as large as a small button. Its name for a screen reader is the trigger text. */
const menuButton =
  "inline-flex h-7 items-center rounded-sm border border-transparent px-2 text-[12px] font-medium text-text-secondary hover:bg-surface-sunken hover:text-text-primary";
