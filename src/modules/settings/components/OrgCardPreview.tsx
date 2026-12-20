// Wat anderen van je onderneming zien (H2 3, punt 9): the card with the name, the place and the contact.
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import type { OrgDetails } from "~/core/auth/organization";

export function OrgCardPreview({ details }: { details: OrgDetails }) {
  const text = useText();
  const name = details.tradeName?.trim() || details.name;
  const contact = [details.signerName, details.businessEmail, details.businessPhone].filter((v) => v?.trim());
  return (
    <figure className="m-0 flex flex-col gap-2">
      <figcaption className="text-[13px] leading-5 text-text-secondary">{text("settings.org.card")}</figcaption>
      <div className="flex max-w-[360px] flex-col gap-0.5 rounded-lg border border-border-subtle bg-surface-raised p-4">
        <span className="text-[15px] leading-6 font-semibold">{name}</span>
        {details.city?.trim() && <span className="text-[14px] leading-[22px] text-text-secondary">{details.city}</span>}
        {contact.map((line) => (
          <span key={line} className="text-[14px] leading-[22px] text-text-secondary">
            {line}
          </span>
        ))}
      </div>
    </figure>
  );
}
