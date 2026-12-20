// The number of the company with its state (H2 3 and 5): gecontroleerd op een datum, of nog niet. The
// button Controleren for a Dutch number, once a day; it says which of the two when it does not work, and
// offers to take over the name and the address as the KvK has them. Nothing blocks.
import { useState } from "react";
import { type KvkDetails, type Organization, verifyRegistration } from "~/core/auth/organization";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice } from "~/core/ui";

interface Props {
  org: Organization;
  numberLabel: string;
  onVerified: (at: string | null) => void;
  onAdopt: (kvk: KvkDetails) => void;
}

const addressOf = (kvk: KvkDetails) => [kvk.addressLine, [kvk.postalCode, kvk.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");

export function RegistrationBlock({ org, numberLabel, onVerified, onAdopt }: Props) {
  const text = useText();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [found, setFound] = useState<KvkDetails | null>(null);
  const dutch = org.registrationKind === "kvk";

  async function check() {
    setBusy(true);
    setNote(null);
    const result = await verifyRegistration(org.id);
    setBusy(false);
    if (!result.ok) return setNote(text("common.error.generic"));
    const data = result.data;
    if (data.state === "verified") {
      onVerified(data.at);
      setFound(data.kvk);
      return;
    }
    setNote(
      text(
        data.state === "notFound"
          ? "settings.org.verify.notFound"
          : data.state === "daily"
            ? "settings.org.verify.daily"
            : data.state === "foreign"
              ? "settings.org.foreign"
              : "settings.org.verify.unavailable",
      ),
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <span className="text-[13px] leading-5 text-text-secondary">{numberLabel}</span>
        <span className="text-[15px] leading-6 tabular-nums">{org.registrationNumber}</span>
        <span className="text-[13px] leading-5 text-text-secondary">
          {org.registrationVerifiedAt ? text("settings.org.verified", { date: formatMomentDate(org.registrationVerifiedAt) }) : dutch ? text("settings.org.unverified") : text("settings.org.foreign")}
        </span>
      </div>
      {dutch && !org.registrationVerifiedAt && (
        <Button size="sm" variant="secondary" className="self-start" loading={busy} onClick={() => void check()}>
          {text("settings.org.verify")}
        </Button>
      )}
      {note && (
        <p role="status" className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {note}
        </p>
      )}
      {found && (
        <InlineNotice
          title={text("settings.org.verify.found", { name: found.name, address: addressOf(found) })}
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                onAdopt(found);
                setFound(null);
              }}
            >
              {text("settings.org.verify.adopt")}
            </Button>
          }
        />
      )}
    </div>
  );
}
