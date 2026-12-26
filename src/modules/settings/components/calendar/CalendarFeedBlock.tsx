// The address for one's own calendar (H6 3 and 4, step 3.4, ARCHITECTUUR 3.85): Maak een adres, then the address
// once with Kopieer. On a next visit only that there is one, since when and when it was last fetched, with
// Nieuw adres maken and Uitzetten. The same block stands on a project (E4), for that project's address.
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useState } from "react";
import "~/core/i18n/calendar";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  ConfirmDialog,
  cx,
  ErrorState,
  focusRing,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import {
  calendarFeedKey,
  createCalendarFeed,
  disableCalendarFeed,
  useCalendarFeedStatus,
} from "~/modules/settings/calendarFeed";

export interface CalendarFeedBlockProps {
  /** Null: his own address. A project: his address for that project. */
  projectId?: string | null;
  /**
   * On the settings page: the sentence on the left of the buttons, as a row of a card whose title already says
   * Je adres. Without it the block stands stacked, as in the window of a project.
   */
  intro?: string;
}

type Copy = "idle" | "copied" | "failed";

/** The address, once. Kopieer puts it on the clipboard; when that is not allowed, it stays here to take over. */
function Address({
  url,
  hideLabel = false,
}: {
  url: string;
  hideLabel?: boolean;
}) {
  const text = useText();
  const id = useId();
  const [copy, setCopy] = useState<Copy>("idle");
  useEffect(() => {
    if (copy !== "copied") return;
    const timer = setTimeout(() => setCopy("idle"), 3000);
    return () => clearTimeout(timer);
  }, [copy]);
  const onCopy = async () => {
    try {
      if (!navigator.clipboard) throw new Error("no clipboard");
      await navigator.clipboard.writeText(url);
      setCopy("copied");
    } catch {
      setCopy("failed");
      (document.getElementById(id) as HTMLInputElement | null)?.select();
    }
  };
  return (
    <div data-calendar-address="" className="flex flex-col gap-3">
      <label
        htmlFor={id}
        className={
          hideLabel ? "sr-only" : "text-[14px] leading-[22px] font-medium"
        }
      >
        {text("calendar.address.title")}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          readOnly
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          className={cx(
            "h-10 w-full min-w-0 flex-1 rounded-md border border-border-default bg-surface-sunken px-3 font-mono text-[13px] text-text-primary",
            focusRing,
          )}
        />
        {/* As high as the field beside it (h-10). */}
        <Button variant="secondary" size="lg" onClick={() => void onCopy()}>
          <span aria-live="polite">
            {copy === "copied"
              ? text("calendar.address.copied")
              : text("calendar.address.copy")}
          </span>
        </Button>
      </div>
      {copy === "failed" && (
        <InlineNotice
          variant="alert"
          title={text("calendar.address.copyFailed")}
        />
      )}
      <p className="m-0 text-[13px] leading-5 text-text-secondary">
        {text("calendar.address.once")}
      </p>
      <p className="m-0 text-[13px] leading-5 text-text-secondary">
        {text("calendar.address.secret")}
      </p>
    </div>
  );
}

export function CalendarFeedBlock({
  projectId = null,
  intro,
}: CalendarFeedBlockProps) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const status = useCalendarFeedStatus(projectId);
  const [address, setAddress] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [renewing, setRenewing] = useState(false);
  const [disabling, setDisabling] = useState(false);

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: calendarFeedKey(projectId) });

  /** Makes the address; the old one, if any, stops at once. Throws, so a dialog stays open and says so. */
  const make = async () => {
    const result = await createCalendarFeed(projectId);
    if (!result.ok) throw result.error;
    setAddress(result.data.url);
    await refresh();
  };

  const onCreate = async () => {
    setCreating(true);
    try {
      await make();
    } catch (error) {
      const code = (error as { code?: string; minutes?: number }).code;
      if (code === "rate_limited")
        toast.problem(
          text("common.error.tooMany", {
            minutes: (error as { minutes?: number }).minutes ?? 60,
          }),
        );
      else if (code === "not_found")
        toast.problem(text("common.error.notFound"));
      else toast.problem(text("common.error.generic"));
    } finally {
      setCreating(false);
    }
  };

  if (status.isError)
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void status.refetch()}
      />
    );
  if (status.isPending)
    return (
      <div aria-hidden="true">
        <Skeleton shape="row" />
      </div>
    );
  const state = status.data;
  // Not his to make: he no longer manages the project, or his account is being deleted.
  if (!state) return null;

  // Only when there is an address: before that there is no date to show.
  const since = state.exists ? (
    <div className="flex flex-col gap-1">
      <p className="m-0 text-[14px] leading-[22px]">
        {text("calendar.exists", { date: formatMomentDate(state.since) })}
      </p>
      <p
        data-calendar-fetched=""
        className="m-0 text-[13px] leading-5 text-text-secondary"
      >
        {state.lastFetched
          ? text("calendar.lastFetched", {
              date: formatMomentDate(state.lastFetched),
            })
          : text("calendar.neverFetched")}
      </p>
    </div>
  ) : null;
  const buttons = state.exists ? (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => setRenewing(true)}>
        {text("calendar.renew")}
      </Button>
      <Button variant="ghost" onClick={() => setDisabling(true)}>
        {text("calendar.disable")}
      </Button>
    </div>
  ) : (
    <div>
      <Button
        variant="primary"
        loading={creating}
        onClick={() => void onCreate()}
      >
        {text("calendar.create")}
      </Button>
    </div>
  );

  return (
    <div
      data-calendar-feed={projectId ? "project" : "own"}
      className="flex flex-col gap-4"
    >
      {intro !== undefined ? (
        <>
          {/* A row of the card: what there is on the left, what you can do on the right; under it on a phone. */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              {since && !address ? (
                since
              ) : (
                <p className="m-0 max-w-[60ch] text-[14px] leading-[22px] text-text-secondary">
                  {intro}
                </p>
              )}
            </div>
            <div className="flex-none">{buttons}</div>
          </div>
          {address && <Address url={address} hideLabel />}
        </>
      ) : (
        <>
          {address && <Address url={address} />}
          {!address && since}
          {buttons}
        </>
      )}
      <ConfirmDialog
        open={renewing}
        onClose={() => setRenewing(false)}
        title={text("calendar.renew.title")}
        body={<p className="m-0">{text("calendar.renew.body")}</p>}
        confirmVerb={text("calendar.renew.confirm")}
        onConfirm={make}
      />
      <ConfirmDialog
        open={disabling}
        onClose={() => setDisabling(false)}
        title={text("calendar.disable.title")}
        body={<p className="m-0">{text("calendar.disable.body")}</p>}
        confirmVerb={text("calendar.disable")}
        variant="danger"
        onConfirm={async () => {
          if (!(await disableCalendarFeed(projectId)))
            throw new Error("not_disabled");
          setAddress(null);
          toast.confirm(text("calendar.disabled"));
          await refresh();
        }}
      />
    </div>
  );
}
