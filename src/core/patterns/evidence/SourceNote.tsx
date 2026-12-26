import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { SourceRef } from "~/core/patterns/types";
import { ReportButton, type ReportSubject } from "./report";

export interface SourceNoteProps {
  source: SourceRef;
  /** What this source is for, in front of it. Already a text from the register. */
  context?: string;
  /** What Klopt dit niet meer? reports. Without it: this source as shown. The button is there only in the app. */
  report?: ReportSubject;
}

/** Where it comes from, which version, and when Kordis last checked it. Only the link may be missing. */
export function SourceNote({ source, context, report }: SourceNoteProps) {
  const text = useText();
  return (
    <p className="m-0 border-t border-border-subtle pt-2.5 text-[12px] leading-[18px] text-text-muted">
      {context && <>{context} </>}
      {text("common.source", {
        note: source.note,
        version: source.version,
        date: formatDay(source.lastCheckedAt),
      })}
      {source.url && (
        <>
          {" "}
          <a href={source.url} rel="noreferrer" target="_blank">
            {text("common.source.link")}
          </a>
        </>
      )}{" "}
      <ReportButton
        subject={
          report ?? {
            kind: "source",
            note: source.note,
            version: source.version,
            url: source.url,
          }
        }
      />
    </p>
  );
}
