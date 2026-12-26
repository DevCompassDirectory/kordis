// Een kopie van je gegevens (H7 3.3, 4 and 5). Vraag een kopie starts export-my-data, which makes the file
// in the background: the button stays off until it is there, or until the page stops waiting and says it did
// not work. A copy that is there can be kept for seven days with Kopie bewaren, also while a newer one is
// being made; after that, or when it is gone, a new one is asked for. The block is its own card.
import { useState } from "react";
import type { FunctionError } from "~/core/data/callFunction";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/privacy";
import { useText } from "~/core/i18n/useText";
import { Button, Card, InlineNotice, useToast } from "~/core/ui";
import {
  type CopyInfo,
  fetchLatestCopy,
  requestCopy,
} from "~/modules/settings/privacy";

type Go = (url: string) => void;
const assign: Go = (url) => window.location.assign(url);

export interface CopyBlockProps {
  copy: CopyInfo | null;
  /** The copy is being made (client state of the page, until a newer copy is there). */
  busy: boolean;
  /** No newer copy came in time: the page stopped waiting. */
  failed?: boolean;
  onRequested: () => void;
  go?: Go;
}

export function CopyBlock({
  copy,
  busy,
  failed = false,
  onRequested,
  go = assign,
}: CopyBlockProps) {
  const text = useText();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [fetching, setFetching] = useState(false);
  // The copy the function said was gone: its notice stays until a new one is there.
  const [goneAt, setGoneAt] = useState<string | null>(null);
  const gone = copy !== null && goneAt === copy.createdAt;

  const problem = (error: FunctionError) =>
    toast.problem(
      error.code === "rate_limited"
        ? text("common.error.tooMany", { minutes: error.minutes ?? 60 })
        : text("common.error.generic"),
    );

  async function ask() {
    setAsking(true);
    const result = await requestCopy();
    setAsking(false);
    if (!result.ok) return problem(result.error);
    onRequested();
  }

  async function keep() {
    if (!copy) return;
    setFetching(true);
    const result = await fetchLatestCopy();
    setFetching(false);
    if (result.ok) return go(result.data.url);
    if (result.error.reason === "gone") return setGoneAt(copy.createdAt);
    problem(result.error);
  }

  // One place per handling: Vraag een kopie on the right of what it gives, Kopie bewaren on the right of the
  // line of the copy that is there. On a phone each button goes under its text.
  return (
    <Card title={text("privacy.copy.title")} as="h2">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <p className="m-0 max-w-[64ch] text-[14px] leading-[22px]">
            {text("privacy.copy.body")}
          </p>
          <Button
            variant="secondary"
            className="self-start sm:flex-none"
            disabled={busy}
            loading={asking}
            onClick={() => void ask()}
          >
            {text("privacy.copy.request")}
          </Button>
        </div>
        {busy && (
          <p
            role="status"
            className="m-0 text-[13px] leading-5 text-text-secondary"
          >
            {text("privacy.copy.busy")}
          </p>
        )}
        {failed && !busy && (
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        )}
        {gone ? (
          <InlineNotice title={text("privacy.copy.gone")} />
        ) : (
          copy && (
            <div
              data-copy-ready=""
              className="flex flex-col gap-3 border-t border-border-subtle pt-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="m-0 text-[14px] leading-[22px] font-medium">
                {text("privacy.copy.ready", {
                  date: formatMomentDate(copy.until),
                })}
              </p>
              <Button
                variant="secondary"
                className="self-start sm:flex-none sm:self-auto"
                loading={fetching}
                onClick={() => void keep()}
              >
                {text("privacy.copy.save")}
              </Button>
            </div>
          )
        )}
      </div>
    </Card>
  );
}
