// Klopt dit niet meer? (DOSSIER 11.3, FLOWS PF-6, ARCHITECTUUR 3.75): the button under a source and at a
// country rule. A pattern fetches nothing, so the app offers the report through this context; where no
// one offers it (the site, a link page), the button is not there.
import { createContext, useContext } from "react";
import { useText } from "~/core/i18n/useText";

/** What a report is about: a country rule by its row, or a source as the note showed it. */
export type ReportSubject =
  | { kind: "country_rule"; ruleId: string; name: string; version: string }
  | { kind: "source"; note: string; version: string; url?: string | null };

export type OfferReport = (subject: ReportSubject) => void;

export const ReportContext = createContext<OfferReport | null>(null);

/** The button, only where the app offers reporting. */
export function ReportButton({ subject }: { subject: ReportSubject }) {
  const text = useText();
  const offer = useContext(ReportContext);
  if (!offer) return null;
  return (
    <button
      type="button"
      data-report={subject.kind}
      onClick={() => offer(subject)}
      className="ml-1 cursor-pointer border-0 bg-transparent p-0 text-[12px] leading-[18px] text-text-muted underline underline-offset-2 hover:text-text-primary"
    >
      {text("common.source.report")}
    </button>
  );
}
