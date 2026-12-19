import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { ChoiceGroup, Field, TextInput, Textarea } from "~/core/ui";
import { type Pilot, type PilotInput, pilotKinds, pilotSchema, pilotVolumes } from "~/site/contact/schema";
import { FormEnd, HiddenField, SentNotice, formCard, useFieldError, useSend } from "./formParts";

const kindKey = {
  company: "site.pilot.kind.company",
  worker: "site.pilot.kind.worker",
  both: "site.pilot.kind.both",
} as const satisfies Record<(typeof pilotKinds)[number], TextKey>;

const volumeKey = {
  "1-5": "site.pilot.volume.1",
  "6-20": "site.pilot.volume.2",
  "20+": "site.pilot.volume.3",
} as const satisfies Record<(typeof pilotVolumes)[number], TextKey>;

const empty: PilotInput = { topic: "pilot", name: "", email: "", company: "", kind: undefined as never, volume: undefined, message: "", website: "" };

/**
 * The sign-up for the pilot (A10a). The number of zzp'ers is only asked of a company or of both.
 * After sending, the confirmation takes the place of the form.
 */
export function PilotForm() {
  const text = useText();
  const { control, handleSubmit, register, setError, formState } = useForm<PilotInput, unknown, Pilot>({
    resolver: zodResolver(pilotSchema),
    defaultValues: empty,
  });
  const kind = useWatch({ control, name: "kind" });
  const showVolume = kind === "company" || kind === "both";
  const errorOf = useFieldError<PilotInput>("site.pilot", formState.errors);
  const { send, sent, failure } = useSend(setError);
  if (sent) return <SentNotice texts="site.pilot" />;

  return (
    <form
      data-form="pilot"
      aria-label={text("site.pilot.form")}
      noValidate
      onSubmit={handleSubmit((values) => send({ ...values, volume: showVolume ? values.volume : undefined }))}
      className={formCard}
    >
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field label={text("site.pilot.name")} error={errorOf("name")}>
            <TextInput name={field.name} autoComplete="name" value={field.value} onChange={field.onChange} />
          </Field>
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <Field label={text("site.pilot.email")} hint={text("site.pilot.email.hint")} error={errorOf("email")}>
            <TextInput name={field.name} type="email" autoComplete="email" value={field.value} onChange={field.onChange} />
          </Field>
        )}
      />
      <Controller
        control={control}
        name="company"
        render={({ field }) => (
          <Field label={text("site.pilot.company")} optional>
            <TextInput name={field.name} autoComplete="organization" value={field.value ?? ""} onChange={field.onChange} />
          </Field>
        )}
      />
      <Controller
        control={control}
        name="kind"
        render={({ field }) => (
          <Field label={text("site.pilot.kind")} error={errorOf("kind")}>
            <ChoiceGroup
              name={field.name}
              value={field.value ?? null}
              onChange={field.onChange}
              options={pilotKinds.map((value) => ({ value, label: text(kindKey[value]) }))}
            />
          </Field>
        )}
      />
      {showVolume && (
        <Controller
          control={control}
          name="volume"
          render={({ field }) => (
            <Field label={text("site.pilot.volume")} optional>
              <ChoiceGroup
                name={field.name}
                value={field.value ?? null}
                onChange={field.onChange}
                options={pilotVolumes.map((value) => ({ value, label: text(volumeKey[value]) }))}
              />
            </Field>
          )}
        />
      )}
      <Controller
        control={control}
        name="message"
        render={({ field }) => (
          <Field label={text("site.pilot.message")} hint={text("site.pilot.message.hint")} optional error={errorOf("message")}>
            <Textarea name={field.name} value={field.value ?? ""} onChange={field.onChange} rows={5} />
          </Field>
        )}
      />
      <HiddenField register={register} />
      <FormEnd texts="site.pilot" failure={failure} busy={formState.isSubmitting} />
    </form>
  );
}
