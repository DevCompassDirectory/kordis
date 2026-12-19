import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useText } from "~/core/i18n/useText";
import { Field, TextInput, Textarea } from "~/core/ui";
import { type Question, type QuestionInput, questionSchema } from "~/site/contact/schema";
import { FormEnd, HiddenField, SentNotice, formCard, useFieldError, useSend } from "./formParts";

const empty: QuestionInput = { topic: "question", name: "", email: "", company: "", message: "", website: "" };

/** A question through Contact (A10): name, e-mail address, company if you like, and the question. */
export function QuestionForm() {
  const text = useText();
  const { control, handleSubmit, register, setError, formState } = useForm<QuestionInput, unknown, Question>({
    resolver: zodResolver(questionSchema),
    defaultValues: empty,
  });
  const errorOf = useFieldError<QuestionInput>("site.contact", formState.errors);
  const { send, sent, failure } = useSend(setError);
  if (sent) return <SentNotice texts="site.contact" />;

  return (
    <form data-form="question" aria-label={text("site.contact.form")} noValidate onSubmit={handleSubmit(send)} className={formCard}>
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
