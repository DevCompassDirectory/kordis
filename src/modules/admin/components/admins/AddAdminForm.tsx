// Add an existing account as admin by its address (T8, ARCHITECTUUR 3.54).
import { type FormEvent, useState } from "react";
import { addAdmin, type AdminChange } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { Button, Field, TextInput, useToast } from "~/core/ui";

const known: AdminChange[] = ["no_account", "already", "last", "self"];

export function AddAdminForm({ onAdded }: { onAdded: () => void }) {
  const text = useText();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const wanted = email.trim();
    if (!wanted) return;
    setBusy(true);
    setProblem(null);
    const answer = await addAdmin(wanted).catch(() => null);
    setBusy(false);
    if (answer === "ok") {
      toast.confirm(text("admin.admins.add.done", { email: wanted }));
      setEmail("");
      onAdded();
      return;
    }
    setProblem(answer && known.includes(answer) ? text(`admin.admins.error.${answer as "no_account" | "already" | "last" | "self"}`) : text("common.state.failed.body"));
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-start gap-3">
      <div className="w-full max-w-[360px]">
        <Field label={text("admin.admins.add.label")} hint={problem ? undefined : text("admin.admins.add.hint")} error={problem ?? undefined}>
          <TextInput name="email" type="email" value={email} onChange={setEmail} />
        </Field>
      </div>
      <div className="pt-[26px]">
        <Button type="submit" variant="secondary" loading={busy}>
          {text("admin.admins.add")}
        </Button>
      </div>
    </form>
  );
}
