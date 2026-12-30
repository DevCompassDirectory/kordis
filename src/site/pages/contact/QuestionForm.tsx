import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useText } from "~/core/i18n/useText";
import { Field, TextInput, Textarea } from "~/core/ui";
import { type Question, type QuestionInput, questionSchema } from "~/site/contact/schema";
import { FormEnd, HiddenField, SentNotice, formCard, useFieldError, useSend } from "./formParts";

const empty: QuestionInput = { topic: "question", name: "", email: "", company: "", message: "", website: "" };

/** A question to start from, picked beside the form; `n` changes on every pick, so picking the same one again fills it in again. */
export interface Starter {
  text: string;
  n: number;
}

/**
 * A question through Contact (A10): name, e-mail address, company if you like, and the question. A starter
 * picked beside the form becomes the question, with the cursor at its end, ready to change.
 */
export function QuestionForm({ starter }: { starter?: Starter }) {
  const text = useText();
  const { control, handleSubmit, register, setError, setValue, formState } = useForm<QuestionInput, unknown, Question>({
    resolver: zodResolver(questionSchema),
    defaultValues: empty,
  });
  const errorOf = useFieldError<QuestionInput>("site.contact", formState.errors);
  const { send, sent, failure } = useSend(setError);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!starter) return;
    setValue("message", starter.text, { shouldDirty: true });
    // After the field shows the new text, so the cursor lands at its end.
    const frame = requestAnimationFrame(() => {
      const area = formRef.current?.querySelector<HTMLTextAreaElement>("textarea[name=message]");
      if (!area) return;
      // Side by side the field is in view; on a phone it is under the starters, so it scrolls to it.
      const beside = window.matchMedia?.("(min-width: 861px)").matches ?? true;
      area.focus({ preventScroll: true });
      if (!beside) area.scrollIntoView?.({ block: "center", behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      area.setSelectionRange(area.value.length, area.value.length);
    });
    return () => cancelAnimationFrame(frame);
  }, [starter, setValue]);
  if (sent) return <SentNotice texts="site.contact" />;

  return (
    <form ref={formRef} data-form="question" aria-label={text("site.contact.form")} noValidate onSubmit={handleSubmit(send)} className={formCard}>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field label={text("site.contact.name")} error={errorOf("name")}>
            <TextInput name={field.name} autoComplete="name" value={field.value} onChange={field.onChange} />
          </Field>
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <Field label={text("site.contact.email")} hint={text("site.contact.email.hint")} error={errorOf("email")}>
            <TextInput name={field.name} type="email" autoComplete="email" value={field.value} onChange={field.onChange} />
          </Field>
        )}
      />
      <Controller
        control={control}
        name="company"
        render={({ field }) => (
          <Field label={text("site.contact.company")} optional>
            <TextInput name={field.name} autoComplete="organization" value={field.value ?? ""} onChange={field.onChange} />
          </Field>
        )}
      />
      <Controller
        control={control}
        name="message"
        render={({ field }) => (
          <Field label={text("site.contact.message")} error={errorOf("message")}>
            <Textarea name={field.name} value={field.value} onChange={field.onChange} rows={6} />
          </Field>
        )}
      />
      <HiddenField register={register} />
      <FormEnd texts="site.contact" failure={failure} busy={formState.isSubmitting} />
    </form>
  );
}
