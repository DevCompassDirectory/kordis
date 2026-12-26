// H2 Instellingen, Onderneming (ARCHITECTUUR 3.43). For the owner only (the route wraps RequireRole). The form
// stays mounted while the company is read again, so a note after Opslaan stays and nothing jumps.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import {
  fetchOrganization,
  type Organization,
  type OrgDetails,
} from "~/core/auth/organization";
import "~/core/i18n/auth";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import type { PageAction } from "~/core/layout";
import { ErrorState, Skeleton } from "~/core/ui";
import { OrgDetailsForm } from "~/modules/settings/components/OrgDetailsForm";
import { RegistrationBlock } from "~/modules/settings/components/RegistrationBlock";
import { SettingsShell } from "~/modules/settings/components/SettingsShell";

const numberKey = {
  kvk: "auth.register.number.kvk",
  kbo: "auth.register.number.kbo",
  ust_id: "auth.register.number.ust",
  tax_number: "auth.register.number.ust",
  other: "auth.register.number.other",
} as const;

const detailsOf = (org: Organization): OrgDetails => ({
  name: org.name,
  tradeName: org.tradeName,
  vatNumber: org.vatNumber,
  addressLine: org.addressLine,
  postalCode: org.postalCode,
  city: org.city,
  businessEmail: org.businessEmail,
  businessPhone: org.businessPhone,
  signerName: org.signerName,
  signerTitle: org.signerTitle,
});

export default function OrganizationPage() {
  const text = useText();
  const party = useActiveParty();
  const queryClient = useQueryClient();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const key = ["organization", orgId];
  const org = useQuery({
    queryKey: key,
    queryFn: () => fetchOrganization(orgId!),
    enabled: orgId !== null,
  });
  const update = (change: Partial<Organization>) =>
    queryClient.setQueryData<Organization>(key, (current) =>
      current ? { ...current, ...change } : current,
    );

  // The shell with the lead and, once the form is there, Opslaan under the cards (on a phone in the bar).
  const shell = (content: ReactNode, save: PageAction | null = null) => (
    <div data-page="settings-org">
      <SettingsShell
        title={text("settings.org.title")}
        lead={text("settings.org.lead")}
        primaryAction={save}
        actionPlacement="form"
      >
        {content}
      </SettingsShell>
    </div>
  );

  if (org.isError)
    return shell(
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void org.refetch()}
      />,
    );
  if (!org.data)
    return shell(
      <div aria-hidden="true" className="flex flex-col gap-4">
        <Skeleton shape="card" />
        <Skeleton shape="card" />
      </div>,
    );
  const data = org.data;
  return (
    <OrgDetailsForm
      orgId={data.id}
      details={detailsOf(data)}
      onSaved={(next) => update(next)}
      frame={shell}
      registration={(adopt) => (
        <RegistrationBlock
          org={data}
          numberLabel={text(
            numberKey[data.registrationKind as keyof typeof numberKey] ??
              "auth.register.number.other",
          )}
          onVerified={(at) =>
            update({ registrationVerifiedAt: at ?? new Date().toISOString() })
          }
          onAdopt={adopt}
          onCountryChanged={() => void org.refetch()}
        />
      )}
      insurance={
        data.kind === "sole_trader" ? (
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("settings.org.insurance.worker")}
          </p>
        ) : undefined
      }
    />
  );
}
