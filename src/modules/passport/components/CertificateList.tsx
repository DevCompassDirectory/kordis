// The certificates, per group, with the archive under them (F1 3). Kordis does not say a certificate is
// real (F1 8): the note says so.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { DeadlineRow } from "~/core/patterns";
import { Button, Card, ConfirmDialog, Disclosure, Dropdown, useToast } from "~/core/ui";
import { type Certificate, type CertificateType, certificateGroups, deleteCertificate, openFile } from "~/modules/passport/passport";

export interface CertificateListProps {
  certificates: Certificate[];
  types: CertificateType[];
  onAdd: () => void;
  onRenew: (certificate: Certificate) => void;
  onChanged: () => void;
}

export function certificateName(certificate: Certificate, types: CertificateType[]): string {
  return certificate.customName ?? types.find((t) => t.key === certificate.typeKey)?.name ?? certificate.typeKey;
}

export function CertificateList({ certificates, types, onAdd, onRenew, onChanged }: CertificateListProps) {
  const text = useText();
  const toast = useToast();
  const [deleting, setDeleting] = useState<Certificate | null>(null);
  const active = certificates.filter((c) => !c.archivedAt);
  const archived = certificates.filter((c) => c.archivedAt);
  const groupOf = (c: Certificate) => types.find((t) => t.key === c.typeKey)?.group ?? "other";

  const view = (c: Certificate) => {
    if (c.filePath) void openFile("certificates", c.filePath).catch(() => toast.problem(text("common.error.generic")));
  };

  return (
    <Card title={text("passport.certificates.title")} action={<Button size="sm" variant="secondary" onClick={onAdd}>{text("passport.certificates.add")}</Button>}>
      <div className="flex flex-col gap-4" data-block="certificates">
        <p className="m-0 text-[13px] text-text-secondary">{text("passport.certificates.note")}</p>
        {active.length === 0 && <p className="m-0 text-[15px] text-text-secondary">{text("passport.certificates.empty")}</p>}
        {certificateGroups.map((group) => {
          const inGroup = active.filter((c) => groupOf(c) === group);
          if (inGroup.length === 0) return null;
          return (
            <section key={group} className="flex flex-col gap-2" data-group={group}>
              <h3 className="m-0 text-[12px] tracking-[0.07em] text-text-muted uppercase">{text(`passport.group.${group}`)}</h3>
              {inGroup.map((c) => (
                <div key={c.id} data-certificate={c.typeKey} className="flex flex-col gap-0.5">
                  <DeadlineRow
                    kind="certificate"
                    title={certificateName(c, types)}
                    held
                    date={c.validUntil}
                    action={
                      <Dropdown
                        align="end"
                        trigger={text("common.more")}
                        items={[
                          ...(c.filePath ? [{ label: text("passport.certificate.view"), onSelect: () => view(c) }] : []),
                          { label: text("status.certificate.renew"), onSelect: () => onRenew(c) },
                          { label: text("passport.certificate.delete"), onSelect: () => setDeleting(c), danger: true },
                        ]}
                      />
                    }
                  />
                  {c.issuer && <p className="m-0 text-[13px] text-text-secondary">{text("passport.certificate.issuerLine", { issuer: c.issuer })}</p>}
                </div>
              ))}
            </section>
          );
        })}
        {archived.length > 0 && (
          <Disclosure summary={text("passport.certificates.archive")}>
            <div className="flex flex-col gap-2" data-block="archive">
              {archived.map((c) => (
                <DeadlineRow key={c.id} kind="certificate" title={certificateName(c, types)} held date={c.validUntil} />
              ))}
            </div>
          </Disclosure>
        )}
      </div>
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={text("passport.certificate.delete.title")}
        body={text("passport.certificate.delete.body")}
        confirmVerb={text("passport.certificate.delete")}
        variant="danger"
        onConfirm={async () => {
          if (!deleting) return;
          await deleteCertificate(deleting.id);
          setDeleting(null);
          toast.confirm(text("passport.certificate.deleted"));
          onChanged();
        }}
      />
    </Card>
  );
}
