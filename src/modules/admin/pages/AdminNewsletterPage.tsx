// T7 Nieuwsbrief on /beheer/nieuwsbrief (step B.8, ARCHITECTUUR 3.53): who is on the list, who has not
// confirmed and who unsubscribed. Read only: nobody is subscribed, confirmed or unsubscribed from here.
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { fetchSubscriptionCounts, type NewsletterState } from "~/core/auth/admin";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { Button, Card, Field, tabPanelProps, Tabs, TextInput } from "~/core/ui";
import { SubscriptionList } from "~/modules/admin/components/newsletter/SubscriptionList";

const states: NewsletterState[] = ["subscribed", "pending", "unsubscribed"];

export default function AdminNewsletterPage() {
  const text = useText();
  const [state, setState] = useState<NewsletterState>("subscribed");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState<string | null>(null);
  const counts = useQuery({ queryKey: ["adminNewsletter", "counts"], queryFn: fetchSubscriptionCounts, retry: false });

  function submit(event: FormEvent) {
    event.preventDefault();
    setSearch(typed.trim() || null);
  }

  return (
    <div data-page="admin-newsletter">
      <PageShell title={text("admin.newsletter.title")} subtitle={text("admin.newsletter.intro")} primaryAction={null} width="wide">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {states.map((key) => (
              <div key={key} data-count={key} className="rounded-lg border border-border-subtle bg-surface p-4">
                <p className="m-0 text-[13px] text-text-secondary">{text(`admin.newsletter.state.${key}`)}</p>
                <p className="m-0 text-[28px] leading-9 font-semibold tabular-nums">{counts.data ? counts.data[key] : "\u00a0"}</p>
              </div>
            ))}
          </div>
          <form role="search" onSubmit={submit} className="flex flex-wrap items-start gap-3">
            <div className="w-full max-w-[320px]">
              <Field label={text("admin.newsletter.search")} hint={text("admin.newsletter.search.hint")}>
                <TextInput name="email" value={typed} onChange={setTyped} />
              </Field>
            </div>
            <div className="pt-[26px]">
              <Button type="submit" variant="secondary">
                {text("admin.newsletter.search.button")}
              </Button>
            </div>
          </form>
          <Tabs tabs={states.map((key) => ({ key, label: text(`admin.newsletter.state.${key}`) }))} active={state} onChange={(key) => setState(key as NewsletterState)} />
          <div {...tabPanelProps(state)}>
            <Card>
              <SubscriptionList state={state} search={search} />
            </Card>
          </div>
        </div>
      </PageShell>
    </div>
  );
}
