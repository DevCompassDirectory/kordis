import { type Control, Controller, type FieldErrors } from "react-hook-form";
import { type Country, numberFields } from "~shared/registration.ts";
import { useText } from "~/core/i18n/useText";
import { Field, TextInput } from "~/core/ui";
import { type RegisterValues, registerErrorKey } from "~/modules/auth/schemas/register";

/** The numbers C3 asks for: the country of establishment decides which (C3 3, the check of step 0.5). */
export function NumberFields({ country, control, errors }: { country: Country; control: Control<RegisterValues>; errors: FieldErrors<RegisterValues> }) {
  const text = useText();
  return (
    <>
      {numberFields(country).map((field) => {
        const key = registerErrorKey(errors[field.name]?.message);
        return (
          <Controller
            key={`${country}-${field.name}`}
            control={control}
            name={field.name}
            render={({ field: input }) => (
              <Field
                label={text(field.label as Parameters<typeof text>[0])}
                hint={field.hint ? text(field.hint as Parameters<typeof text>[0]) : undefined}
                optional={!field.required}
                error={key ? text(key) : undefined}
              >
                <TextInput name={field.name} autoComplete="off" value={input.value} onChange={input.onChange} />
              </Field>
            )}
          />
        );
      })}
    </>
  );
}
