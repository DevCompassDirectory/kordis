// The names of certificate types, for the required certificates of a role and the marks of a crewlid (J12, J14).
import { useQuery } from "@tanstack/react-query";
import { fetchCertificateTypes } from "~/core/data/certificateTypes";
import { formatList } from "~/core/i18n/format";
import type { RoleCertificate } from "~/core/roles/workRoles";

export function useCertificateNames() {
  const types = useQuery({ queryKey: ["certificateTypes"], queryFn: fetchCertificateTypes, staleTime: 60 * 60 * 1000 });
  const names = new Map((types.data ?? []).map((t) => [t.key, t.name]));
  const one = (typeKey: string, customName?: string | null) => (typeKey === "other" ? (customName ?? "") : (names.get(typeKey) ?? typeKey));
  return {
    one,
    list: (certificates: Array<RoleCertificate | string>) =>
      formatList(certificates.map((c) => (typeof c === "string" ? one(c) : one(c.typeKey, c.customName))).filter((n) => n !== "")),
  };
}
