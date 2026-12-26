// Dit vraagt aandacht (F1 3): only when there is something. Each line with its button on the right.
import { formatDay, today } from "~/core/i18n/format";
import "~/core/i18n/intake";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { DeadlineRow } from "~/core/patterns";
import { Button, Card } from "~/core/ui";
import type { AttentionItem } from "~/modules/passport/completeness";
import type { Certificate, CertificateType } from "~/modules/passport/passport";
import { certificateName } from "./CertificateList";

export interface AttentionListProps {
  items: AttentionItem[];
  types: CertificateType[];
  onRenew: (certificate: Certificate) => void;
  onAddInsurance: () => void;
}

export function AttentionList({
  items,
  types,
  onRenew,
  onAddInsurance,
}: AttentionListProps) {
  const text = useText();
  if (items.length === 0) return null;
  return (
    <Card
      title={text("passport.attention.title")}
      count={items.length}
      as="h2"
      flush
    >
      <div className="px-4" data-block="attention">
        {items.map((item) =>
          item.kind === "certificate" ? (
            <DeadlineRow
              key={item.certificate.id}
              kind="certificate"
              title={certificateName(item.certificate, types)}
              held
              date={item.certificate.validUntil}
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onRenew(item.certificate)}
                >
                  {text("status.certificate.renew")}
                </Button>
              }
            />
          ) : item.kind === "insurance" ? (
            <DeadlineRow
              key={item.insurance.id}
              kind="insurance"
              title={item.insurance.kind}
              held
              date={item.insurance.validUntil}
              action={
                <Button size="sm" variant="secondary" onClick={onAddInsurance}>
                  {text("passport.insurance.add")}
                </Button>
              }
            />
          ) : (
            <div
              key="intake"
              className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 border-b border-border-subtle py-3.5 last:border-b-0"
              data-attention="intake"
            >
              <p className="m-0 min-w-0 flex-1 text-[14px] leading-5">
                {text(
                  item.validUntil < today()
                    ? "intake.renew.notice.expired"
                    : "intake.renew.notice.soon",
                  { date: formatDay(item.validUntil) },
                )}
              </p>
              <Button size="sm" variant="secondary" href={href("intake")}>
                {text("passport.business.intake.open")}
              </Button>
            </div>
          ),
        )}
      </div>
    </Card>
  );
}
