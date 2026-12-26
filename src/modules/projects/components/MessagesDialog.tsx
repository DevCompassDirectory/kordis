// Bericht sturen (E4.1 4, FLOWS KE-20): the messages of one job and a field. They are for agreeing on the
// job and never enter the dossier. The other side gets a notification, and a mail at most once an hour.
import "~/core/i18n/messages";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { formatMomentDate, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  ErrorState,
  Field,
  Modal,
  Skeleton,
  Textarea,
} from "~/core/ui";
import {
  fetchBookingMessages,
  type PeoplePerson,
  sendBookingMessage,
} from "~/modules/projects/people";

export function MessagesDialog({
  person,
  onClose,
  onSent,
}: {
  person: Pick<PeoplePerson, "id" | "personName">;
  onClose: () => void;
  onSent: () => void;
}) {
  const text = useText();
  const messages = useQuery({
    queryKey: ["bookingMessages", person.id],
    queryFn: () => fetchBookingMessages(person.id),
  });
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!body.trim()) return setError(text("job.messages.error"));
    setError(null);
    setBusy(true);
    const result = await sendBookingMessage(person.id, body);
    setBusy(false);
    if (!result.ok) return setError(text("common.error.generic"));
    setBody("");
    void messages.refetch();
    onSent();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("people.menu.message")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.close")}
          </Button>
          <Button loading={busy} onClick={() => void send()}>
            {text("job.messages.send")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
          {text("messages.rule.worker")}
        </p>
        {messages.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            onRetry={() => void messages.refetch()}
          />
        ) : messages.isPending ? (
          <Skeleton shape="row" />
        ) : messages.data.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("job.messages.empty")}
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {messages.data.map((m) => (
              <li
                key={m.id}
                data-message={m.mine ? "mine" : "theirs"}
                className={`flex flex-col gap-0.5 rounded-[10px] p-3 ${m.mine ? "bg-surface-sunken" : "border border-border-subtle"}`}
              >
                <span className="text-[13px] leading-5 text-text-muted">
                  {m.senderName} · {formatMomentDate(m.createdAt)}{" "}
                  {formatTime(m.createdAt)}
                </span>
                <p className="m-0 text-[14px] leading-[22px] whitespace-pre-line">
                  {m.body}
                </p>
              </li>
            ))}
          </ul>
        )}
        <Field
          label={text("job.messages.placeholder", {
            orgName: person.personName,
          })}
          error={error ?? undefined}
        >
          <Textarea
            name="people-message"
            value={body}
            onChange={setBody}
            rows={3}
          />
        </Field>
      </div>
    </Modal>
  );
}
