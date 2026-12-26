// Wat anderen van je onderneming zien (H2 3, punt 9): the card with the name, the place and the contact, as an
// example inside the card Zo zien anderen je onderneming. It has the frame of the card others see.
import type { OrgDetails } from "~/core/auth/organization";

export function OrgCardPreview({ details }: { details: OrgDetails }) {
  const name = details.tradeName?.trim() || details.name;
  const contact = [
    details.signerName,
    details.businessEmail,
    details.businessPhone,
  ].filter((v) => v?.trim());
  return (
    <div
      data-org-card=""
      className="flex max-w-[360px] flex-col gap-0.5 rounded-lg border border-border-subtle bg-surface px-4 py-3.5"
    >
      <span className="text-[14px] leading-5 font-semibold">{name}</span>
      {details.city?.trim() && (
        <span className="text-[13px] leading-5 text-text-secondary">
          {details.city}
        </span>
      )}
      {contact.map((line) => (
        <span key={line} className="text-[13px] leading-5 text-text-secondary">
          {line}
        </span>
      ))}
    </div>
  );
}
