// Nog open, beside the asking (J16, O.49b): per role how many places nobody was asked for yet.
import "~/core/i18n/ask";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import type { Place } from "~/modules/asks/asks";

export interface OpenPlacesCardProps {
  roles: Array<{ id: string; name: string }>;
  /** The places nobody is asked for. */
  unasked: Place[];
}

export function OpenPlacesCard({ roles, unasked }: OpenPlacesCardProps) {
  const text = useText();
  return (
    <Card title={text("ask.open.title")} as="h2" region>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {roles.map((role) => {
          const mine = unasked.filter((p) => p.roleId === role.id);
          const count = mine.reduce((n, p) => n + p.open, 0);
          const [only] = mine;
          return (
            <li key={role.id} data-open-role={role.id} className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block text-[14px] leading-5 font-medium">{role.name}</span>
                <span className="block text-[13px] leading-5 text-text-secondary">
                  {only && mine.length === 1 && `${[formatShortDay(only.day), only.shiftName].filter(Boolean).join(", ")} · `}
                  {count > 0 ? text("ask.open.unasked", { count }) : text("ask.open.enough")}
                </span>
              </span>
              <span className="text-[14px] leading-5 font-semibold tabular-nums">{count}</span>
            </li>
          );
        })}
      </ul>
      <p className="m-0 mt-3 text-[13px] leading-5 text-text-secondary">{text("ask.open.note")}</p>
    </Card>
  );
}
