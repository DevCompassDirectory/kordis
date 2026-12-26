import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import type {
  AgreementState,
  BookingState,
  ConnectionState,
  DocumentState,
  DossierState,
  InquiryAnswerState,
  InquiryState,
  StandingAgreementState,
} from "~/core/status/enums";
import { statusLabelKey } from "~/core/status/labels";
import type { SlotState } from "~/core/status/slot";
import { cx } from "~/core/ui";

/** Nine kinds, one chip. The type keeps the state of a job off a document (COMPONENTS 3.3, 3.7). */
export type ProcessState =
  | { kind: "dossier"; state: DossierState }
  | { kind: "booking"; state: BookingState }
  | { kind: "agreement"; state: AgreementState }
  | { kind: "document"; state: DocumentState }
  | { kind: "connection"; state: ConnectionState }
  | { kind: "standing_agreement"; state: StandingAgreementState }
  | { kind: "inquiry"; state: InquiryState }
  | { kind: "inquiry_answer"; state: InquiryAnswerState }
  /** A place on a shift, for the company (J2, J5, E4). */
  | { kind: "slot"; state: SlotState };

export interface StatusChipProps {
  status: ProcessState;
  /** Solid is the brand colour, for what is done. Never a signal colour. */
  emphasis?: "default" | "solid";
}

const register = {
  dossier: statusLabelKey.dossier_state,
  booking: statusLabelKey.booking_state,
  agreement: statusLabelKey.agreement_state,
  document: statusLabelKey.document_state,
  connection: statusLabelKey.connection_state,
  standing_agreement: statusLabelKey.standing_agreement_state,
  inquiry: statusLabelKey.inquiry_state,
  inquiry_answer: statusLabelKey.inquiry_answer,
} as const;

export function statusChipKey(status: ProcessState): TextKey {
  if (status.kind === "slot") return `status.slot.${status.state}` as TextKey;
  return (register[status.kind] as Readonly<Record<string, TextKey>>)[
    status.state
  ]!;
}

export function StatusChip({ status, emphasis = "default" }: StatusChipProps) {
  const text = useText();
  return (
    <span
      data-status={`${status.kind}.${status.state}`}
      className={cx(
        "inline-flex h-[22px] items-center gap-1.5 rounded-sm border px-[9px] text-[12px] leading-none font-medium whitespace-nowrap",
        emphasis === "solid"
          ? "border-transparent bg-interactive-subtle text-interactive-hover"
          : "border-border-subtle bg-surface-sunken text-text-secondary",
      )}
    >
      {text(statusChipKey(status))}
    </span>
  );
}
