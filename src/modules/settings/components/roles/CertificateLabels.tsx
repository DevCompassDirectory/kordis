// The requirements of a role as labels (H8 3). A label never breaks over two lines: a long name is cut, and
// the whole name stays readable as its title.
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import type { RoleCertificate } from "~/core/roles/workRoles";
import { Pill } from "~/core/ui";

export function CertificateLabels({
  certificates,
  names,
}: {
  certificates: RoleCertificate[];
  names: Map<string, string>;
}) {
  const text = useText();
  if (certificates.length === 0)
    return (
      <span className="text-[12px] leading-[18px] font-normal text-text-muted">
        {text("roles.row.certificates.none")}
      </span>
    );
  return (
    <ul
      data-certificates=""
      className="m-0 flex min-w-0 list-none flex-wrap gap-1.5 p-0"
    >
      {certificates.map((c) => {
        const name =
          c.typeKey === "other"
            ? (c.customName ?? "")
            : (names.get(c.typeKey) ?? c.typeKey);
        return (
          <li
            key={`${c.typeKey}-${c.customName ?? ""}`}
            title={name}
            className="flex min-w-0 max-w-full"
          >
            <Pill>{name}</Pill>
          </li>
        );
      })}
    </ul>
  );
}
