// Afspraak invullen (J10 4): the first proposal on an active relation, by the company, with the roles of Onze rollen.
// The fields are empty, also when an earlier agreement expired (J10 7). Loading the roles can fail: then retry.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/crew";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import { Button, ErrorState, Modal, Skeleton, useToast } from "~/core/ui";
import {
  crewFailure,
  proposeCrewAgreement,
} from "~/modules/crew/crewAgreements";
import { draftToInput } from "~/modules/crew/crewAgreementSchema";
import { CrewAgreementForm } from "./CrewAgreementForm";

export function FillAgreement({
  orgId,
  connectionId,
  name,
  onProposed,
}: {
  orgId: string;
  connectionId: string;
  name: string;
  onProposed: (agreementId: string | null) => void;
}) {
  const text = useText();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const roles = useQuery({
    queryKey: ["workRoles", orgId],
    queryFn: () => fetchWorkRoles(orgId),
    enabled: open,
  });
  return (
    <>
      {/* A handling of a row is secondary: the page keeps one primary button (redesign rule 3). */}
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {text("crewAgreements.fill")}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        wide
        title={text("crewAgreements.form.title", { name })}
      >
        {roles.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void roles.refetch()}
          />
        ) : !roles.data ? (
          <Skeleton shape="card" />
        ) : (
          <CrewAgreementForm
            mode="new"
            otherName={name}
            roles={roles.data.map((r) => ({
              id: r.id,
              name: r.name,
              certificates: r.certificates,
            }))}
            minFrom={today()}
            onCancel={() => setOpen(false)}
            onSubmit={async (draft) => {
              const result = await proposeCrewAgreement({
                connectionId,
                ...draftToInput(draft),
              });
              if (!result.ok) return text(crewFailure(result.error));
              toast.confirm(text("crewAgreements.proposed", { name }));
              setOpen(false);
              onProposed(result.data?.agreementId ?? null);
              return null;
            }}
          />
        )}
      </Modal>
    </>
  );
}
