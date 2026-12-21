// The own names typed with Anders, with how often they were chosen (T3, FLOWS BH-4 steps 1 and 2).
import type { CustomCertificateName } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { Button, Card } from "~/core/ui";

export interface CustomNamesProps {
  names: CustomCertificateName[];
  onLink: (name: string) => void;
  onAdd: (name: string) => void;
}

export function CustomNames({ names, onLink, onAdd }: CustomNamesProps) {
  const text = useText();
  return (
    <Card title={text("admin.certificates.custom.title")}>
      <div className="flex flex-col" data-block="custom-names">
        {names.length === 0 ? (
          <p className="m-0 text-[15px] text-text-secondary">{text("admin.certificates.custom.empty")}</p>
        ) : (
          <>
            <p className="m-0 mb-2 text-[13px] text-text-secondary">{text("admin.certificates.custom.note")}</p>
            {names.map((n) => (
              <div key={n.name.toLowerCase()} data-custom-name={n.name} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border-subtle py-3 last:border-b-0">
                <div className="min-w-0 flex-1 basis-[220px]">
                  <p className="m-0 text-[15px] font-medium">{n.name}</p>
                  <p className="m-0 text-[13px] text-text-secondary tabular-nums">
                    {n.chosen === 1 ? text("admin.certificates.custom.chosen.one") : text("admin.certificates.custom.chosen", { count: n.chosen, people: n.people })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => onLink(n.name)}>
                    {text("admin.certificates.custom.link")}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => onAdd(n.name)}>
                    {text("admin.certificates.custom.add")}
                  </Button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </Card>
  );
}
