import { type FormEvent, useState } from "react";
import { verifyCode } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { Button, Field, TextInput } from "~/core/ui";

/** The code from the app (ARCHITECTUUR 3.47). Right: the session becomes aal2 and onDone follows. */
export function CodeForm({ factorId, onDone }: { factorId: string | null; onDone: () => void }) {
  const text = useText();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!factorId) return;
    if (!/^\d{6}$/.test(code.replace(/\s/g, ""))) {
      setError(text("admin.mfa.wrong"));
      return;
    }
    setBusy(true);
    const result = await verifyCode(factorId, code);
    setBusy(false);
    if (result === "ok") onDone();
    else setError(text(result === "wrong" ? "admin.mfa.wrong" : "admin.mfa.failed"));
  };

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-4">
      <Field label={text("admin.mfa.code")} hint={text("admin.mfa.code.hint")} error={error}>
        <TextInput name="code" autoComplete="one-time-code" value={code} onChange={(v) => (setCode(v), setError(undefined))} />
      </Field>
      <Button type="submit" loading={busy} disabled={!factorId}>
        {text("admin.mfa.submit")}
      </Button>
    </form>
  );
}
