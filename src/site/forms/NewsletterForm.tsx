import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { callFunction } from "~/core/data/callFunction";
import { useText } from "~/core/i18n/useText";
import { Button, Field, InlineNotice, TextInput, cx } from "~/core/ui";
import { type Newsletter, type NewsletterInput, type NewsletterSource, newsletterSchema } from "~/site/newsletter";

export interface NewsletterFormProps {
  /** Where the form stands: on Backstage or under an article (DATABASE 3.8). */
  source: NewsletterSource;
  /** Field and button side by side from a wide screen, for the block under an article. */
  row?: boolean;
}

type Failure = { kind: "failed" } | { kind: "rateLimited"; minutes: number };

/**
 * The newsletter (COMPONENTS 7.5, A22 9.2): only an e-mail address. After sending it always says a mail
 * with a link is on its way, also when the address is on the list already, so it gives nothing away.
 */
export function NewsletterForm({ source, row = false }: NewsletterFormProps) {
  const text = useText();
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const { control, handleSubmit, register, setError, formState } = useForm<NewsletterInput, unknown, Newsletter>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "", source, website: "" },
  });

  const send = async (values: Newsletter) => {
    setFailure(null);
    const result = await callFunction("subscribe-newsletter", values);
    if (result.ok) return setSent(true);
    const { code, field, minutes } = result.error;
    if (code === "invalid_input" && field === "email") setError("email", { type: "server", message: "email" }, { shouldFocus: true });
    else if (code === "rate_limited") setFailure({ kind: "rateLimited", minutes: minutes ?? 60 });
    else setFailure({ kind: "failed" });
  };

  if (sent) {
    return (
      <div data-newsletter-sent="" role="status" className="flex items-start gap-3 rounded-lg border border-border-subtle bg-surface p-4">
        <MailCheck className="mt-0.5 size-5 shrink-0 text-interactive" aria-hidden="true" />
        <p className="m-0 text-[15px] leading-6">{text("site.newsletter.sent")}</p>
      </div>
    );
  }

  const busy = formState.isSubmitting;
  return (
    <form
      data-newsletter-form={source}
      aria-label={text("site.newsletter.title")}
      noValidate
      onSubmit={handleSubmit(send)}
      className="relative flex flex-col gap-3"
    >
      <div className={cx("flex flex-col gap-3", row && "sm:flex-row sm:items-start")}>
        <div className="min-w-0 flex-1">
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <Field label={text("site.newsletter.email")} error={formState.errors.email ? text("site.newsletter.error.email") : undefined}>
                <TextInput name={field.name} type="email" autoComplete="email" value={field.value} onChange={field.onChange} />
              </Field>
            )}
          />
        </div>
        <div className={cx(row && "sm:pt-[26px]")}>
          <Button type="submit" variant="primary" loading={busy} block={!row}>
            {busy ? text("site.newsletter.sending") : text("site.newsletter.submit")}
          </Button>
        </div>
      </div>
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      {failure && (
        <div data-newsletter-failure={failure.kind}>
          <InlineNotice
            variant="alert"
            title={
              failure.kind === "rateLimited"
                ? text("site.newsletter.rateLimited", { minutes: String(failure.minutes) })
                : text("site.newsletter.failed")
            }
          />
        </div>
      )}
    </form>
  );
}
