// The list per group, with how often a kind is in a passport (T3).
import type { AdminCertificateType } from "~/core/auth/admin";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import { certificateGroupKeys } from "./groups";

export function TypeList({ types }: { types: AdminCertificateType[] }) {
  const text = useText();
  return (
    <Card title={text("admin.certificates.list.title")}>
      <div className="flex flex-col gap-5" data-block="types">
        {certificateGroupKeys.map((group) => {
          const inGroup = types.filter((t) => t.group_key === group);
          if (inGroup.length === 0) return null;
          return (
            <section key={group} data-group={group} className="flex flex-col">
              <h3 className="m-0 mb-1 text-[12px] tracking-[0.07em] text-text-muted uppercase">{text(`passport.group.${group}`)}</h3>
              {inGroup.map((t) => (
                <div key={t.key} data-type={t.key} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-border-subtle py-2 last:border-b-0">
                  <p className="m-0 text-[15px]">
                    {t.name}
                    {t.typical_validity_months !== null && <span className="text-[13px] text-text-secondary"> · {text("admin.certificates.list.validity", { count: t.typical_validity_months })}</span>}
                  </p>
                  <p className="m-0 text-[13px] text-text-secondary tabular-nums">{text("admin.certificates.list.inUse", { count: t.in_use })}</p>
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </Card>
  );
}
