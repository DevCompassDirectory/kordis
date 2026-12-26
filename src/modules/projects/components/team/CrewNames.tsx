// Bekijk namen (J2 4, PL-2): the names a supplier gave on a request, with per name whether a required certificate
// is missing, and nothing more. Not whether someone is employed or a zzp'er, no price, no dossier. A project lead
// reads it too, with the line that the price is for owner and planner. Aanvraag intrekken stands here for whoever
// may ask crew.
import { useText } from "~/core/i18n/useText";
import { CertificateFlag } from "~/core/patterns";
import { Avatar, Button, Modal } from "~/core/ui";
import {
  type CrewRequest,
  type CrewRequests,
  crewNames,
} from "~/modules/projects/team";

export interface CrewNamesProps {
  request: CrewRequest;
  crew: CrewRequests;
  /** A project lead: he sees the names, never a price. */
  lead: boolean;
  /** Absent: he may not withdraw the request, or it no longer runs. */
  onWithdraw?: () => void;
  onClose: () => void;
}

export function CrewNames({
  request,
  crew,
  lead,
  onWithdraw,
  onClose,
}: CrewNamesProps) {
  const text = useText();
  const names = crewNames(crew, request.id);
  return (
    <Modal
      open
      onClose={onClose}
      title={text("team.crew.names.title", { supplier: request.supplierName })}
      // Withdrawing ends something: it stands in the footer, apart from the names, and asks first.
      footer={
        onWithdraw ? (
          <Button
            variant="danger"
            className="max-sm:w-full"
            onClick={onWithdraw}
          >
            {text("team.crew.cancelRequest")}
          </Button>
        ) : undefined
      }
    >
      <div data-crew-names={request.id} className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("team.crew.names.body")}
        </p>
        {names.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("people.crew.waiting", { supplier: request.supplierName })}
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-md border border-border-subtle p-0">
            {names.map((n) => (
              <li
                key={n.name}
                data-crew-name=""
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-4 py-2.5"
              >
                <Avatar name={n.name} size="md" tone="lila" />
                <span className="min-w-0 text-[14px] leading-5 font-medium text-text-primary">
                  {n.name}
                </span>
                {n.missing && (
                  <span className="col-start-2">
                    <CertificateFlag state="missing">
                      {text("status.slot.missing")}
                    </CertificateFlag>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        {lead && (
          <p className="m-0 text-[13px] leading-5 text-text-muted">
            {text("team.crew.agreement.noPrice")}
          </p>
        )}
      </div>
    </Modal>
  );
}
