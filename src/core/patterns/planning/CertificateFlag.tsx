// A sign with a word for the certificates of a person (COMPONENTS 4.20): one has expired, one expires soon, one
// is missing for a role, or the passport is not shared. Never a colour: the word says it. The word comes from the
// page, in its own namespace, as with a Field.
import type { ReactNode } from "react";

export interface CertificateFlagProps {
  state: "missing" | "expiring" | "expired" | "not_shared";
  children: ReactNode;
}

const paths: Record<CertificateFlagProps["state"], string> = {
  missing: "M8 4.5v4M8 11h.01M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z",
  expired: "M8 4.5v4M8 11h.01M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z",
  expiring: "M8 5v3l2 1.5M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z",
  not_shared: "M5 7V5.5a3 3 0 0 1 6 0V7M4 7h8v6H4z",
};

/**
 * On a phone, where the flag stands in the column under a name, it has the 12/18 of the other quiet values of the
 * row, with a smaller icon. From 640 pixels the words never break, so a row never squeezes them; on a phone they
 * may, only when the column is narrower than the words, and the icon stays on the first line.
 */
export function CertificateFlag({ state, children }: CertificateFlagProps) {
  return (
    <span
      data-certificate-flag={state}
      className="inline-flex items-start gap-1.5 text-[13px] leading-5 text-text-secondary max-sm:text-[12px] max-sm:leading-[18px]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="mt-[3px] size-3 shrink-0 sm:mt-0.5 sm:size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d={paths[state]} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="min-w-0 sm:whitespace-nowrap">{children}</span>
    </span>
  );
}
