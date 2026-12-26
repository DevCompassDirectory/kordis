// Meekijken door Kordis (H7 3.5, DATABASE 3.9): whether Kordis may look along and until when, with
// Toestemming intrekken; otherwise the days (at most seven) and Toestemming geven. The owner of a company
// gives it for the company, anyone else for his own data. Each active permission says what it covers; the form
// stays while the current target (the company, or his own data) has none. Below, everything Kordis opened.
import { useState } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/privacy";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Select, useToast } from "~/core/ui";
import {
  grantSupport,
  maxSupportDays,
  revokeSupport,
  subjectKey,
  type SupportInfo,
} from "~/modules/settings/privacy";

const dayOptions = Array.from({ length: maxSupportDays }, (_, index) => ({
  value: index + 1,
  label: String(index + 1),
}));

export interface SupportAccessProps {
  support: SupportInfo;
  /** The active party: the grant is for it when support.canGrantOrg. */
  orgId: string | null;
  onChanged: () => void;
}

export function SupportAccess({
  support,
  orgId,
  onChanged,
}: SupportAccessProps) {
  const text = useText();
  const toast = useToast();
  const [days, setDays] = useState(maxSupportDays);
  const [busy, setBusy] = useState<string | null>(null);
  const forOrg = support.canGrantOrg && orgId !== null;
  const target = forOrg ? orgId : null;
  const targetActive = support.active.some((grant) => grant.orgId === target);

  async function grant() {
    setBusy("grant");
    const ok = await grantSupport(target, days);
    setBusy(null);
    if (!ok) return toast.problem(text("common.error.generic"));
    onChanged();
  }

  async function revoke(id: string) {
    setBusy(id);
    const ok = await revokeSupport(id);
    setBusy(null);
    if (!ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("privacy.support.revoked"));
    onChanged();
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 max-w-[64ch] text-[14px] leading-[22px]">
        {text("privacy.support.body")}
      </p>
      {support.active.length > 0 ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {support.active.map((grant) => (
            <li
              key={grant.id}
              className="flex flex-col gap-3 border-t border-border-subtle py-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-col">
                <span className="text-[14px] leading-[22px] font-medium">
                  {text("privacy.support.active", {
                    date: formatMomentDate(grant.validUntil),
                  })}
                </span>
                <span className="text-[13px] leading-5 text-text-secondary">
                  {grant.orgName
                    ? text("privacy.support.org", { orgName: grant.orgName })
                    : text("privacy.support.personal")}
                </span>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="self-start sm:self-auto"
                loading={busy === grant.id}
                onClick={() => void revoke(grant.id)}
              >
                {text("privacy.support.revoke")}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-[14px] leading-[22px] font-medium">
          {text("privacy.support.inactive")}
        </p>
      )}
      {!targetActive && (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {forOrg && support.orgName
              ? text("privacy.support.org", { orgName: support.orgName })
              : text("privacy.support.personal")}
          </p>
          {/* The days and the button on one line, both as high as a field; the hint under the whole line. */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={text("privacy.support.days")}
              hint={text("privacy.support.days.hint")}
              action={
                <Button
                  size="lg"
                  variant="secondary"
                  loading={busy === "grant"}
                  onClick={() => void grant()}
                >
                  {text("privacy.support.grant")}
                </Button>
              }
            >
              <Select
                name="support-days"
                value={days}
                onChange={setDays}
                options={dayOptions}
              />
            </Field>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-1.5 border-t border-border-subtle pt-4">
        <h3 className="m-0 text-[13px] leading-5 font-medium">
          {text("privacy.support.log.title")}
        </h3>
        {support.log.length === 0 ? (
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("privacy.support.log.empty")}
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] leading-[22px] tabular-nums">
            {support.log.map((row) => (
              <li key={row.id}>
                {text("privacy.support.log.row", {
                  date: formatMomentDate(row.occurredAt),
                  what: text(subjectKey(row.subject)),
                })}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
