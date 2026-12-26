// The number of the company with its state (H2 3 and 5): gecontroleerd op een datum, of nog niet. The
// button Controleren for a Dutch number, once a day; it says which of the two when it does not work, and
// offers to take over the name and the address as the KvK has them. Nothing blocks. Land of nummer wijzigen
// opens its form under the number (H2 4). Laid out as a field of the card: the label, the number with its
// state, and the buttons on the right of that line.
import { useState } from "react";
import {
  type KvkDetails,
  type Organization,
  verifyRegistration,
} from "~/core/auth/organization";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice } from "~/core/ui";
import { CountryChange } from "~/modules/settings/components/CountryChange";

interface Props {
  org: Organization;
  numberLabel: string;
  onVerified: (at: string | null) => void;
  onAdopt: (kvk: KvkDetails) => void;
  /** After Land of nummer wijzigen: the page reads the company again. */
  onCountryChanged?: () => void;
}

const addressOf = (kvk: KvkDetails) =>
  [kvk.addressLine, [kvk.postalCode, kvk.city].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");

export function RegistrationBlock({
  org,
  numberLabel,
  onVerified,
  onAdopt,
  onCountryChanged,
}: Props) {
  const text = useText();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [found, setFound] = useState<KvkDetails | null>(null);
  const [changing, setChanging] = useState(false);
  const dutch = org.registrationKind === "kvk";
  const canCheck = dutch && !org.registrationVerifiedAt;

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
    <div data-registration="" className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[13px] leading-5 font-medium">
            {numberLabel}
          </span>
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="text-[14px] leading-[22px] tabular-nums">
              {org.registrationNumber}
            </span>
            <span className="text-[13px] leading-5 text-text-secondary">
              {org.registrationVerifiedAt
                ? text("settings.org.verified", {
                    date: formatMomentDate(org.registrationVerifiedAt),
                  })
                : dutch
                  ? text("settings.org.unverified")
                  : text("settings.org.foreign")}
            </span>
          </span>
        </div>
        {(canCheck || (onCountryChanged && !changing)) && (
          <div className="flex flex-col gap-2 sm:flex-row">
            {canCheck && (
              <Button
                variant="secondary"
                className="w-full sm:w-auto"
                loading={busy}
                onClick={() => void check()}
              >
                {text("settings.org.verify")}
              </Button>
            )}
            {onCountryChanged && !changing && (
              <Button
                variant="secondary"
                className="w-full sm:w-auto"
                onClick={() => setChanging(true)}
              >
                {text("settings.org.country.change")}
              </Button>
            )}
          </div>
        )}
      </div>
      {note && (
        <p
          role="status"
          className="m-0 text-[13px] leading-5 text-text-secondary"
        >
          {note}
        </p>
      )}
      {found && (
        <InlineNotice
          title={text("settings.org.verify.found", {
            name: found.name,
            address: addressOf(found),
          })}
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
      {changing && onCountryChanged && (
        <CountryChange
          org={org}
          onCancel={() => setChanging(false)}
          onChanged={() => {
            setChanging(false);
            onCountryChanged();
          }}
        />
      )}
    </div>
  );
}
