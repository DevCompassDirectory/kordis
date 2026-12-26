// F1 Werk-paspoort on /paspoort (step 1.2, ARCHITECTUUR 3.57). The start of a sole trader. A colleague
// or an employee sees only the head and the certificates: intake, insurances and terms belong to a
// company (F1 5). After Met wie ik mijn paspoort deel stands the Terugblik of a sole trader (F1 10, P.16).
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchProfile } from "~/core/auth/account";
import { useActiveParty } from "~/core/auth/activeParty";
import { fetchOrganization } from "~/core/auth/organization";
import { useSession } from "~/core/auth/session";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { ErrorState, Skeleton, useToast } from "~/core/ui";
import { AttentionList } from "~/modules/passport/components/AttentionList";
import { BusinessBlock } from "~/modules/passport/components/BusinessBlock";
import { TermsBlock } from "~/modules/passport/components/TermsBlock";
import { fetchOwnTerms } from "~/modules/passport/ownTerms";
import { CertificateDialog } from "~/modules/passport/components/CertificateDialog";
import { CertificateList } from "~/modules/passport/components/CertificateList";
import { InsuranceDialog } from "~/modules/passport/components/InsuranceDialog";
import { InsuranceList } from "~/modules/passport/components/InsuranceList";
import { LookbackBlock } from "~/modules/passport/components/LookbackBlock";
import { PassportEmpty } from "~/modules/passport/components/PassportEmpty";
import { EmployerSharing } from "~/modules/passport/components/EmployerSharing";
import { SharingBlock } from "~/modules/passport/components/SharingBlock";
import { attentionItems, missingItems } from "~/modules/passport/completeness";
import {
  type Certificate,
  fetchCertificates,
  fetchCertificateTypes,
  fetchInsurances,
  fetchLatestIntake,
} from "~/modules/passport/passport";

type Dialog =
  | { kind: "certificate"; renewing?: Certificate; key: number }
  | { kind: "insurance"; key: number }
  | null;

export default function PassportPage() {
  const text = useText();
  const toast = useToast();
  const session = useSession();
  const party = useActiveParty();
  const userId = session.status === "signed_in" ? session.userId : null;
  const active = party.status === "ready" ? party.party : null;
  const member =
    !active || active.kind === "company" || active.role !== "owner";
  const orgId = active?.orgId ?? null;
  const [dialog, setDialog] = useState<Dialog>(null);

  const profile = useQuery({
    queryKey: ["profile", userId],
    queryFn: () => fetchProfile(userId!),
    enabled: userId !== null,
  });
  const types = useQuery({
    queryKey: ["certificateTypes"],
    queryFn: fetchCertificateTypes,
    staleTime: Infinity,
  });
  const certificates = useQuery({
    queryKey: ["certificates", userId],
    queryFn: () => fetchCertificates(userId!),
    enabled: userId !== null,
  });
  const business = !member && orgId !== null;
  const insurances = useQuery({
    queryKey: ["insurances", orgId],
    queryFn: () => fetchInsurances(orgId!),
    enabled: business,
  });
  const intake = useQuery({
    queryKey: ["intake", userId],
    queryFn: () => fetchLatestIntake(userId!),
    enabled: business && userId !== null,
  });
  const org = useQuery({
    queryKey: ["organization", orgId],
    queryFn: () => fetchOrganization(orgId!),
    enabled: business,
  });
  const ownTerms = useQuery({
    queryKey: ["ownTerms", orgId],
    queryFn: () => fetchOwnTerms(orgId!),
    enabled: business,
  });

  const queries = [
    profile,
    types,
    certificates,
    ...(business ? [insurances, intake, org, ownTerms] : []),
  ];
  const failed = queries.some((q) => q.isError);
  const loaded = queries.every((q) => q.data !== undefined);
  const refresh = () => {
    void certificates.refetch();
    if (business) void insurances.refetch();
  };
  const openCertificate = (renewing?: Certificate) =>
    setDialog({ kind: "certificate", renewing, key: Date.now() });
  const openInsurance = () => setDialog({ kind: "insurance", key: Date.now() });

  const facts = {
    member,
    certificates: certificates.data ?? [],
    insurances: insurances.data ?? [],
    intakeValidUntil: intake.data?.validUntil ?? null,
  };
  const missing = missingItems(facts);
  const nothingYet =
    facts.certificates.length === 0 &&
    facts.insurances.length === 0 &&
    !intake.data;
  const name = profile.data
    ? `${profile.data.firstName} ${profile.data.lastName}`.trim()
    : undefined;

  // The empty passport of a sole trader has its first step in the card that explains it, so the page has no
  // second button for the same (rule 3). Otherwise Certificaat toevoegen is the one handling of the page.
  const empty = !member && nothingYet;
  const completeness =
    missing.length === 0
      ? text("passport.complete")
      : text("passport.missing", {
          items: missing
            .map((item) => text(`passport.missing.${item}`))
            .join(", "),
        });

  return (
    <div data-page="passport" data-member={member || undefined}>
      <PageShell
        title={text("passport.title")}
        eyebrow={name && active ? `${name} · ${active.name}` : undefined}
        // A colleague or an employee misses at most certificates, and the card already says there are none.
        subtitle={
          loaded && !failed && !(member && missing.length > 0)
            ? completeness
            : undefined
        }
        primaryAction={
          loaded && !empty
            ? {
                label: text("passport.certificates.add"),
                onClick: () => openCertificate(),
              }
            : null
        }
        width="content"
      >
        {failed ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => queries.forEach((q) => void q.refetch())}
          />
        ) : !loaded ? (
          <Skeleton shape="card" count={3} />
        ) : (
          <div className="flex flex-col gap-4">
            {empty && <PassportEmpty onAdd={() => openCertificate()} />}
            <AttentionList
              items={attentionItems(facts)}
              types={types.data!}
              onRenew={openCertificate}
              onAddInsurance={openInsurance}
            />
            <CertificateList
              certificates={facts.certificates}
              types={types.data!}
              lead={member ? text("passport.member.note") : undefined}
              onRenew={openCertificate}
              onChanged={refresh}
            />
            {business && org.data && (
              <BusinessBlock org={org.data} intake={intake.data ?? null} />
            )}
            {business && ownTerms.data && <TermsBlock sets={ownTerms.data} />}
            {business && (
              <InsuranceList
                insurances={facts.insurances}
                onAdd={openInsurance}
                onChanged={refresh}
              />
            )}
            {business && <SharingBlock />}
            {business && userId && orgId && (
              <LookbackBlock profileId={userId} orgId={orgId} />
            )}
            <EmployerSharing />
          </div>
        )}
      </PageShell>
      {dialog?.kind === "certificate" && userId && types.data && (
        <CertificateDialog
          key={dialog.key}
          open
          onClose={() => setDialog(null)}
          onSaved={() => {
            setDialog(null);
            toast.confirm(text("passport.certificate.saved"));
            refresh();
          }}
          profileId={userId}
          types={types.data}
          renewing={dialog.renewing}
        />
      )}
      {dialog?.kind === "insurance" && orgId && (
        <InsuranceDialog
          key={dialog.key}
          open
          onClose={() => setDialog(null)}
          onSaved={() => {
            setDialog(null);
            toast.confirm(text("passport.insurance.saved"));
            refresh();
          }}
          orgId={orgId}
        />
      )}
    </div>
  );
}
