// One application or question in T1 (T01 3). Every change goes through a function that writes the log.
import { useState } from "react";
import { type InboxItem as Item, invitePilot, setApplication, setMessage } from "~/core/auth/admin";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Card, cx, Field, focusRing, InlineNotice, Textarea, useToast } from "~/core/ui";

const linkButton = cx(
  "inline-flex h-9 items-center rounded-md border border-border-default bg-surface px-3 text-[14px] font-medium text-text-primary hover:bg-surface-sunken",
  focusRing,
);

export function InboxItem({ item, onChanged }: { item: Item; onChanged: () => void }) {
  const text = useText();
  const toast = useToast();
  const [note, setNote] = useState(item.handledNote ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const run = async (key: string, action: () => Promise<boolean>, confirm?: string) => {
    setBusy(key);
    setFailed(false);
    const done = await action();
    setBusy(null);
    if (!done) return setFailed(true);
    toast.confirm(confirm ?? text("common.saved"));
    onChanged();
  };

  const invite = () =>
    run(
      "invite",
      async () => {
        const result = await invitePilot(item.email);
        if (!result.ok) return false;
        if (!result.data.mailSent) setLink(result.data.link);
        return true;
      },
      text("admin.inbox.invite.done"),
    );

  const open = item.kind === "application" ? item.state === "new" || item.state === "contacted" : item.state === "new";

  return (
    <Card>
      <article data-inbox-item={item.kind} className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-[12px] tracking-[0.04em] text-text-muted uppercase">{text(`admin.inbox.kind.${item.kind}`)}</p>
          <span data-state={item.state} className="rounded-sm border border-border-default px-2 py-0.5 text-[12px] text-text-secondary">
            {text(`admin.inbox.state.${item.state}`)}
          </span>
        </div>
        <div>
          <h3 className="text-[16px] font-semibold text-text-primary">{item.name}</h3>
          <p className="text-[14px] text-text-secondary">
            {[item.email, item.companyName, item.partyKind && text(`admin.inbox.party.${item.partyKind}`)].filter(Boolean).join(" · ")}
          </p>
          {item.hiresPerYear && <p className="text-[14px] text-text-secondary">{text("admin.inbox.hires", { range: item.hiresPerYear })}</p>}
          <p className="text-[13px] text-text-muted">{text("admin.inbox.received", { date: formatMomentDate(item.createdAt) })}</p>
        </div>
        {item.message && <p className="text-[14px] whitespace-pre-line text-text-primary">{item.message}</p>}

        {item.kind === "application" && open && (
          <Field label={text("admin.inbox.note")} optional>
            <Textarea name={`note-${item.id}`} value={note} onChange={setNote} rows={2} />
          </Field>
        )}
        {item.kind === "application" && !open && item.handledNote && (
          <p className="text-[13px] text-text-secondary">
            {text("admin.inbox.note")}: {item.handledNote}
          </p>
        )}

        {failed && <InlineNotice variant="alert" title={text("admin.mfa.failed")} />}
        {link && <InlineNotice title={text("admin.inbox.invite.notSent")} body={<span className="break-all">{link}</span>} />}

        <div className="flex flex-wrap gap-2">
          {item.kind === "application" && open && (
            <>
              <Button size="sm" loading={busy === "invite"} onClick={() => void invite()}>
                {text("admin.inbox.invite")}
              </Button>
              {item.state === "new" && (
                <Button size="sm" variant="secondary" loading={busy === "contacted"} onClick={() => void run("contacted", () => setApplication(item.id, "contacted", note))}>
                  {text("admin.inbox.contacted")}
                </Button>
              )}
              <Button size="sm" variant="secondary" loading={busy === "declined"} onClick={() => void run("declined", () => setApplication(item.id, "declined", note))}>
                {text("admin.inbox.decline")}
              </Button>
            </>
          )}
          {item.kind === "message" &&
            (open ? (
              <Button size="sm" variant="secondary" loading={busy === "answered"} onClick={() => void run("answered", () => setMessage(item.id, "answered"))}>
                {text("admin.inbox.answered")}
              </Button>
            ) : (
              <Button size="sm" variant="ghost" loading={busy === "reopen"} onClick={() => void run("reopen", () => setMessage(item.id, "new"))}>
                {text("admin.inbox.reopen")}
              </Button>
            ))}
          <a className={cx(linkButton, "h-8 px-2.5 text-[13px]")} href={`mailto:${item.email}`}>
            {text("admin.inbox.reply")}
          </a>
        </div>
      </article>
    </Card>
  );
}
