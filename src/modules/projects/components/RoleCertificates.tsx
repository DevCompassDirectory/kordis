// The requirements of a role as labels (E4.6 3): the kinds the company asks for, without any judgement.
// Without requirements it says so, or shows nothing where a row leaves the line out (showNone false).
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import type { RoleCertificate } from "~/core/roles/workRoles";

interface Props {
  certificates: RoleCertificate[];
  names: Map<string, string>;
  showNone?: boolean;
}

export function RoleCertificates({
  certificates,
  names,
  showNone = true,
}: Props) {
  const text = useText();
  if (certificates.length === 0 && !showNone) return null;
  if (certificates.length === 0)
    return (
      <span className="text-[13px] leading-5 text-text-muted">
        {text("roles.row.certificates.none")}
      </span>
    );
  return (
    <ul
      data-certificates=""
      className="m-0 flex list-none flex-wrap gap-1.5 p-0"
    >
      {certificates.map((c) => (
        <li
          key={`${c.typeKey}-${c.customName ?? ""}`}
          className="inline-flex h-[22px] items-center rounded-sm border border-border-subtle bg-surface-sunken px-2 text-[12px] leading-none text-text-secondary"
        >
          {c.typeKey === "other"
            ? c.customName
            : (names.get(c.typeKey) ?? c.typeKey)}
        </li>
      ))}
    </ul>
  );
}
