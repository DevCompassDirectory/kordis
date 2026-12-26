import { useText } from "~/core/i18n/useText";

export interface AnswerOriginProps {
  source: "role" | "deviation" | "chosen" | "person";
  /** The role it was taken from, or deviated from. */
  roleName?: string | null;
  /** At a choice: what each role answered. */
  roleValues?: Array<{ roleName: string; label: string }>;
  note?: string | null;
}

/**
 * Where an answer in the dossier comes from (COMPONENTS 4.8): taken from the role, deviated from it with the
 * note, chosen from the roles, or answered for this person. The source comes from the database.
 */
export function AnswerOrigin({
  source,
  roleName,
  roleValues = [],
  note,
}: AnswerOriginProps) {
  const text = useText();
  const deviatedFrom = roleValues[0]?.roleName ?? roleName ?? "";
  const line =
    source === "role"
      ? text("dossier.origin.role", { role: roleName ?? "" })
      : source === "deviation"
        ? text("dossier.origin.deviation", { role: deviatedFrom })
        : source === "chosen"
          ? text("dossier.origin.chosen", {
              roles: roleValues.map((r) => r.roleName).join(", "),
            })
          : text("dossier.origin.person");
  return (
    <div
      data-answer-origin={source}
      className="flex flex-col gap-0.5 text-[12px] leading-[18px] text-text-muted"
    >
      <span>{line}</span>
      {source === "chosen" && roleValues.length > 0 && (
        <ul className="m-0 list-none p-0">
          {roleValues.map((r) => (
            <li key={r.roleName}>
              {r.roleName}: {r.label}
            </li>
          ))}
        </ul>
      )}
      {note && (
        <span className="text-[13px] leading-5 text-text-secondary">
          {note}
        </span>
      )}
    </div>
  );
}
