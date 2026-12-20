// H2 Instellingen, Onderneming (ARCHITECTUUR 3.43). For the owner only (the route wraps RequireRole).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useActiveParty } from "~/core/auth/activeParty";
import { fetchOrganization, type Organization, type OrgDetails } from "~/core/auth/organization";
import "~/core/i18n/auth";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { ErrorState, Skeleton } from "~/core/ui";
import { CountryChange } from "~/modules/settings/components/CountryChange";
import { OrgDetailsForm } from "~/modules/settings/components/OrgDetailsForm";
import { RegistrationBlock } from "~/modules/settings/components/RegistrationBlock";
import { SettingsSection, SettingsShell } from "~/modules/settings/components/SettingsShell";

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
  const org = useQuery({ queryKey: key, queryFn: () => fetchOrganization(orgId!), enabled: orgId !== null });
  const update = (change: Partial<Organization>) => queryClient.setQueryData<Organization>(key, (current) => (current ? { ...current, ...change } : current));
  // Taking over from the KvK puts the name and the address in the form; Opslaan saves them.
  const adopt = (kvk: { name: string; addressLine: string | null; postalCode: string | null; city: string | null }) =>
    update({ name: kvk.name, addressLine: kvk.addressLine, postalCode: kvk.postalCode, city: kvk.city });

  return (
    <div data-page="settings-org">
      <SettingsShell title={text("settings.org.title")}>
        <p className="m-0 mb-6 text-[15px] leading-6 text-text-secondary">{text("settings.org.lead")}</p>
        {org.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void org.refetch()} />
        ) : !org.data ? (
          <div aria-hidden="true" className="flex flex-col gap-4">
            <Skeleton shape="card" />
            <Skeleton shape="card" />
          </div>
        ) : (
          <OrgDetailsForm
            key={`${org.data.name}|${org.data.addressLine}|${org.data.city}`}
            orgId={org.data.id}
            details={detailsOf(org.data)}
            onSaved={(next) => update(next)}
            registration={
              <SettingsSection>
                <RegistrationBlock
                  org={org.data}
                  numberLabel={text(numberKey[org.data.registrationKind as keyof typeof numberKey] ?? "auth.register.number.other")}
                  onVerified={(at) => update({ registrationVerifiedAt: at ?? new Date().toISOString() })}
                  onAdopt={adopt}
                />
                <CountryChange org={org.data} onChanged={() => void org.refetch()} />
              </SettingsSection>
            }
            insurance={
              org.data.kind === "sole_trader" ? (
                <p className="m-0 border-b border-border-subtle py-6 text-[14px] leading-[22px] text-text-secondary">{text("settings.org.insurance.worker")}</p>
              ) : undefined
            }
          />
        )}
      </SettingsShell>
    </div>
  );
}
