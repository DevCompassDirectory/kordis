import { useState } from "react";
import type { FieldErrors, FieldValues, Path, UseFormRegister, UseFormSetError } from "react-hook-form";
import { Link } from "react-router";
import { callFunction } from "~/core/data/callFunction";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, InlineNotice } from "~/core/ui";

/** The texts of a form: Contact (A10) or the sign-up for the pilot (A10a). */
export type FormTexts = "site.contact" | "site.pilot";

type Failure = { kind: "failed" } | { kind: "rateLimited"; minutes: number };

/** The ends of the error keys, as the schema in _shared/contact.ts names them. */
const errorEnds = ["name", "email", "kind", "message", "messageLength"] as const;
type ErrorEnd = (typeof errorEnds)[number];

/** The text under a wrong field, from the message the schema gave it. */
export function useFieldError<T extends FieldValues>(texts: FormTexts, errors: FieldErrors<T>) {
  const text = useText();
  return (name: Path<T>): string | undefined => {
    const end = (errors[name]?.message as string | undefined) ?? undefined;
    if (!end || !(errorEnds as readonly string[]).includes(end)) return undefined;
    return text(`${texts}.error.${end as ErrorEnd}` as TextKey);
  };
}

/**
 * Sends a form to submit-contact. A field the function refuses comes back under that field; any
 * other failure is a notice above the button, and what was filled in stays (A10 5).
 */
export function useSend<T extends FieldValues>(setError: UseFormSetError<T>) {
  const [failure, setFailure] = useState<Failure | null>(null);
  const [sent, setSent] = useState(false);
  const send = async (values: Record<string, unknown>) => {
    setFailure(null);
    const result = await callFunction("submit-contact", values);
    if (result.ok) {
      setSent(true);
      return;
    }
    const { code, field, minutes } = result.error;
    if (code === "invalid_input" && field && field in values) {
      const end = field === "message" && typeof values.message === "string" && values.message.length > 0 ? "messageLength" : field;
      setError(field as Path<T>, { type: "server", message: end }, { shouldFocus: true });
    } else if (code === "rate_limited") {
      setFailure({ kind: "rateLimited", minutes: minutes ?? 60 });
    } else {
      setFailure({ kind: "failed" });
    }
  };
  return { send, sent, failure };
}

export function SentNotice({ texts }: { texts: FormTexts }) {
  const text = useText();
  return (
    <div data-form-sent="" role="status" className="rounded-lg border border-border-subtle bg-surface p-6 shadow-sm">
      <InlineNotice title={text(`${texts}.sent.title`)} body={text(`${texts}.sent.body`, { term: text("site.contact.term") })} />
    </div>
  );
}

/** The field a person does not see: a program that fills it in sends nothing (A10 8). */
export function HiddenField<T extends FieldValues & { website?: string }>({ register }: { register: UseFormRegister<T> }) {
  return (
    <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
      <input type="text" tabIndex={-1} autoComplete="off" {...register("website" as Path<T>)} />
    </div>
  );
}

export function FormEnd({ texts, failure, busy }: { texts: FormTexts; failure: Failure | null; busy: boolean }) {
  const text = useText();
  return (
    <>
      {failure && (
        <div data-form-failure={failure.kind}>
          <InlineNotice
            variant="alert"
            title={failure.kind === "rateLimited" ? text(`${texts}.rateLimited`, { minutes: String(failure.minutes) }) : text(`${texts}.failed`)}
          />
        </div>
      )}
      <div className="flex flex-col items-start gap-3">
        <Button type="submit" variant="primary" size="lg" loading={busy}>
          {busy ? text(`${texts}.sending`) : text(`${texts}.submit`)}
        </Button>
        <p className="m-0 text-[13px] leading-5 text-text-muted">
          {text(`${texts}.privacy`)} <Link to={href("privacy")}>{text(`${texts}.privacy.link`)}</Link>
        </p>
      </div>
    </>
  );
}

export const formCard =
  "relative flex flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[0_1px_2px_rgba(23,21,43,0.04),0_12px_32px_-12px_rgba(23,21,43,0.12)] md:p-8";
