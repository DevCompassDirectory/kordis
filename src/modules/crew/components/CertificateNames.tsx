// The required certificates of a role in an agreement (J10 5), as labels. The supplier sees them too (J10 7).
import { useQuery } from "@tanstack/react-query";
import { fetchCertificateTypes } from "~/core/data/certificateTypes";
import "~/core/i18n/crew";
import { useText } from "~/core/i18n/useText";
import type { RoleCertificate } from "~/core/roles/workRoles";

export function CertificateNames({ certificates }: { certificates: RoleCertificate[] }) {
  const text = useText();
  const types = useQuery({ queryKey: ["certificateTypes"], queryFn: fetchCertificateTypes, staleTime: 60 * 60 * 1000, enabled: certificates.length > 0 });
  if (certificates.length === 0) return <span className="text-[13px] leading-5 text-text-muted">{text("crewAgreements.rates.certificates.none")}</span>;
  const names = new Map((types.data ?? []).map((t) => [t.key, t.name]));
  return (
    <ul data-certificates="" aria-label={text("crewAgreements.rates.certificates")} className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {certificates.map((c) => (
        <li
          key={`${c.typeKey}-${c.customName ?? ""}`}
          className="inline-flex h-[22px] items-center rounded-sm border border-border-subtle bg-surface-sunken px-2 text-[12px] leading-none text-text-secondary"
        >
          {c.typeKey === "other" ? c.customName : (names.get(c.typeKey) ?? c.typeKey)}
        </li>
      ))}
    </ul>
  );
}
