import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { SourceRef } from "~/core/patterns/types";

export interface SourceNoteProps {
  source: SourceRef;
  /** What this source is for, in front of it. Already a text from the register. */
  context?: string;
}

/** Where it comes from, which version, and when Kordis last checked it. Only the link may be missing. */
export function SourceNote({ source, context }: SourceNoteProps) {
  const text = useText();
  return (
    <p className="m-0 border-t border-border-subtle pt-2.5 text-[12px] leading-[18px] text-text-muted">
      {context && <>{context} </>}
      {text("common.source", { note: source.note, version: source.version, date: formatDay(source.lastCheckedAt) })}
      {source.url && (
        <>
          {" "}
          <a href={source.url} rel="noreferrer" target="_blank">
            {text("common.source.link")}
          </a>
        </>
      )}
    </p>
  );
}
