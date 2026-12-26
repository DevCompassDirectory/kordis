// Je eigen agenda's in Kordis (H6 10, step P.17): what is busy in the calendars he switches on counts in Kordis as
// not available. For everyone with an account, also an employee and a crewlid (PL-11); nobody else sees the list,
// the names or the times. Switching on asks fetch-calendars to fetch it now; a failure there says nothing, the
// row shows the state.
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/calendar";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  InlineNotice,
  List,
  Skeleton,
  useToast,
} from "~/core/ui";
import {
  type CalendarSource,
  calendarSourcesKey,
  fetchSourceNow,
  removeSource,
  setCounts,
  useCalendarSources,
} from "~/modules/settings/calendarSources";
import { CalendarSourceRow } from "~/modules/settings/components/calendar/CalendarSourceRow";
import { FindAddress } from "~/modules/settings/components/calendar/FindAddress";
import { RenameSourceDialog } from "~/modules/settings/components/calendar/RenameSourceDialog";
import { SourceAddressDialog } from "~/modules/settings/components/calendar/SourceAddressDialog";

const explanation = [
  "calendar.in.stores",
  "calendar.in.reads",
  "calendar.in.counts",
  "calendar.in.ownShifts",
  "calendar.in.private",
  "calendar.source.hidden",
] as const;

export function OwnCalendars({ staff }: { staff: boolean }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const sources = useCalendarSources();
  const [adding, setAdding] = useState(false);
  const [replacing, setReplacing] = useState<CalendarSource | null>(null);
  const [renaming, setRenaming] = useState<CalendarSource | null>(null);
  const [removing, setRemoving] = useState<CalendarSource | null>(null);
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: calendarSourcesKey });

  async function counts(source: CalendarSource, next: boolean) {
    // At once in the list; the database says how it stands.
    queryClient.setQueryData<CalendarSource[]>(calendarSourcesKey, (list) =>
      list?.map((s) => (s.id === source.id ? { ...s, counts: next } : s)),
    );
    try {
      const result = await setCounts(source.id, next);
      if (result.code !== "ok") throw new Error(result.code);
      toast.confirm(
        text(next ? "calendar.source.on.done" : "calendar.source.off.done", {
          name: source.name,
        }),
      );
      if (next && result.fetch) {
        await fetchSourceNow(source.id);
      }
    } catch {
      toast.problem(text("common.error.generic"));
    }
    await refresh();
  }

  const list = sources.data ?? [];
  const allOff = list.length > 0 && list.every((s) => !s.counts);

  return (
    <section
      data-own-calendars=""
      aria-labelledby="own-calendars-title"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <div className="flex min-h-[34px] items-center">
          <h2
            id="own-calendars-title"
            className="m-0 text-[15px] leading-6 font-semibold"
          >
            {text("calendar.in.title")}
          </h2>
        </div>
        <p className="m-0 max-w-[720px] text-[14px] leading-[22px] text-text-secondary">
          {text("calendar.in.lead")}
        </p>
      </div>
      {allOff && <InlineNotice title={text("calendar.in.allOff")} />}
      <Card
        title={text("calendar.in.list")}
        as="h3"
        count={list.length > 0 ? list.length : undefined}
        flush
        action={
          <Button size="sm" onClick={() => setAdding(true)}>
            {text("calendar.source.add")}
          </Button>
        }
        footer={
          <p className="m-0 text-[13px] leading-5 text-text-muted">
            {text("calendar.in.interval")}
          </p>
        }
      >
        {sources.isError ? (
          <div className="p-4">
            <ErrorState
              title={text("common.state.failed.title")}
              body={text("common.state.failed.body")}
              onRetry={() => void sources.refetch()}
            />
          </div>
        ) : sources.data === undefined ? (
          <div className="p-4">
            <Skeleton shape="row" count={2} />
          </div>
        ) : list.length === 0 ? (
          <p
            data-calendar-empty=""
            className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary"
          >
            {text(staff ? "calendar.in.empty.staff" : "calendar.in.empty")}
          </p>
        ) : (
          <List bare columns={["minmax(0,1fr)", "auto"]}>
            {list.map((source) => (
              <CalendarSourceRow
                key={source.id}
                source={source}
                onCounts={(next) => void counts(source, next)}
                onRename={() => setRenaming(source)}
                onReplace={() => setReplacing(source)}
                onRemove={() => setRemoving(source)}
              />
            ))}
          </List>
        )}
      </Card>
      <Card title={text("calendar.find.title")} as="h3" flush>
        <FindAddress />
      </Card>
      <Card>
        <ul
          data-calendar-explanation=""
          className="m-0 flex list-none flex-col gap-2 p-0"
        >
          {explanation.map((key) => (
            <li key={key} className="text-[13px] leading-5 text-text-secondary">
              {text(key)}
            </li>
          ))}
        </ul>
      </Card>

      <SourceAddressDialog
        open={adding}
        onClose={() => setAdding(false)}
        onSaved={() => {
          setAdding(false);
          toast.confirm(text("calendar.source.added"));
          void refresh();
        }}
      />
      {replacing && (
        <SourceAddressDialog
          open
          replacing={{ id: replacing.id, name: replacing.name }}
          onClose={() => setReplacing(null)}
          onSaved={() => {
            setReplacing(null);
            toast.confirm(text("calendar.source.replaced"));
            void refresh();
          }}
        />
      )}
      {renaming && (
        <RenameSourceDialog
          source={renaming}
          onClose={() => setRenaming(null)}
          onRenamed={() => {
            setRenaming(null);
            toast.confirm(text("calendar.source.renamed"));
            void refresh();
          }}
        />
      )}
      {removing && (
        <ConfirmDialog
          open
          onClose={() => setRemoving(null)}
          variant="danger"
          title={text("calendar.source.remove.title", { name: removing.name })}
          body={text("calendar.source.remove.body")}
          confirmVerb={text("calendar.source.remove.confirm")}
          onConfirm={async () => {
            if (!(await removeSource(removing.id)))
              throw new Error("remove_calendar_source");
            toast.confirm(text("calendar.source.removed"));
            setRemoving(null);
            void refresh();
          }}
        />
      )}
    </section>
  );
}
