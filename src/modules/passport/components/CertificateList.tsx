// The certificates, per group, with the archive under them (F1 3). Kordis does not say a certificate is
// real (F1 8): the note at the foot of the card says so. Certificaat toevoegen is the handling of the page
// (PageShell), so the card has none of its own.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { DeadlineRow } from "~/core/patterns";
import {
  Accordion,
  AccordionCount,
  AccordionItem,
  Card,
  ConfirmDialog,
  Dropdown,
  useToast,
} from "~/core/ui";
import {
  type Certificate,
  type CertificateType,
  certificateGroups,
  deleteCertificate,
  openFile,
} from "~/modules/passport/passport";

export interface CertificateListProps {
  certificates: Certificate[];
  types: CertificateType[];
  /** A line at the top of the card, such as what a colleague or an employee finds here. */
  lead?: string;
  onRenew: (certificate: Certificate) => void;
  onChanged: () => void;
}

export function certificateName(
  certificate: Certificate,
  types: CertificateType[],
): string {
  return (
    certificate.customName ??
    types.find((t) => t.key === certificate.typeKey)?.name ??
    certificate.typeKey
  );
}

export function CertificateList({
  certificates,
  types,
  lead,
  onRenew,
  onChanged,
}: CertificateListProps) {
  const text = useText();
  const toast = useToast();
  const [deleting, setDeleting] = useState<Certificate | null>(null);
  const active = certificates.filter((c) => !c.archivedAt);
  const archived = certificates.filter((c) => c.archivedAt);
  const groupOf = (c: Certificate) =>
    types.find((t) => t.key === c.typeKey)?.group ?? "other";

  const view = (c: Certificate) => {
    if (c.filePath)
      void openFile("certificates", c.filePath).catch(() =>
        toast.problem(text("common.error.generic")),
      );
  };

  return (
    <>
      <Card
        title={text("passport.certificates.title")}
        count={active.length > 0 ? active.length : undefined}
        as="h2"
        flush
        footer={
          <p className="m-0 text-[12px] leading-[18px] text-text-muted">
            {text("passport.certificates.note")}
          </p>
        }
      >
        <div data-block="certificates">
          {/* Empty, the main message comes first and the lead is its second line, in one block. With
              certificates the lead is a band of its own above them. */}
          {active.length === 0 ? (
            <div className="flex flex-col gap-1.5 px-4 py-4">
              <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                {text("passport.certificates.empty")}
              </p>
              {lead && (
                <p className="m-0 text-[13px] leading-5 text-pretty text-text-secondary">
                  {lead}
                </p>
              )}
            </div>
          ) : (
            lead && (
              <p className="m-0 border-b border-border-subtle px-4 py-3 text-[13px] leading-5 text-pretty text-text-secondary">
                {lead}
              </p>
            )
          )}
          {certificateGroups.map((group) => {
            const inGroup = active.filter((c) => groupOf(c) === group);
            if (inGroup.length === 0) return null;
            return (
              <section
                key={group}
                data-group={group}
                className="border-b border-border-subtle px-4 pt-3 last:border-b-0"
              >
                <h3 className="m-0 text-[13px] leading-5 font-medium text-text-secondary">
                  {text(`passport.group.${group}`)}
                </h3>
                {inGroup.map((c) => (
                  <DeadlineRow
                    key={c.id}
                    kind="certificate"
                    title={certificateName(c, types)}
                    held
                    date={c.validUntil}
                    detail={
                      c.issuer
                        ? text("passport.certificate.issuerLine", {
                            issuer: c.issuer,
                          })
                        : undefined
                    }
                    action={
                      <Dropdown
                        align="end"
                        trigger={text("common.more")}
                        items={[
                          ...(c.filePath
                            ? [
                                {
                                  label: text("passport.certificate.view"),
                                  onSelect: () => view(c),
                                },
                              ]
                            : []),
                          {
                            label: text("status.certificate.renew"),
                            onSelect: () => onRenew(c),
                          },
                          {
                            label: text("passport.certificate.delete"),
                            onSelect: () => setDeleting(c),
                            danger: true,
                            divider: true,
                          },
                        ]}
                      />
                    }
                  />
                ))}
              </section>
            );
          })}
        </div>
      </Card>
      {/* The archive is a list, so it folds as an Accordion, a card of its own right under the certificates. */}
      {archived.length > 0 && (
        <Accordion separate>
          <AccordionItem
            title={text("passport.certificates.archive")}
            aside={<AccordionCount>{archived.length}</AccordionCount>}
            flush
          >
            <div data-block="archive" className="px-4">
              {archived.map((c) => (
                <DeadlineRow
                  key={c.id}
                  kind="certificate"
                  title={certificateName(c, types)}
                  held
                  date={c.validUntil}
                />
              ))}
            </div>
          </AccordionItem>
        </Accordion>
      )}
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
    </>
  );
}
