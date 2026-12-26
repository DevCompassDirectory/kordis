// Leverancier toevoegen (J10 4): the name of the business and an address of its owner or a planner. During the
// pilot only a business that already works with Kordis and has Crew leveren aan can be added; the page says so
// before an address is typed, and no invitation mail goes out (add.noSupplier, ARCHITECTUUR 3.107).
import { type FormEvent, useState } from "react";
import "~/core/i18n/crew";
import { useText } from "~/core/i18n/useText";
import { Button, Field, InlineNotice, Modal, TextInput, useToast } from "~/core/ui";
import { addSupplier, crewFailure } from "~/modules/crew/crewAgreements";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const answeredAtEmail = new Set(["crewAgreements.add.noSupplier", "crewAgreements.add.exists", "crewAgreements.add.self"]);

export function AddSupplierDialog({ orgId, open, onClose, onAdded }: { orgId: string; open: boolean; onClose: () => void; onAdded: () => void }) {
  const text = useText();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<{ name?: string; email?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  function close() {
    setName("");
    setEmail("");
    setError({});
    onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const business = name.trim();
    const address = email.trim();
    const problems = {
      ...(business === "" || business.length > 120 ? { name: text("common.field.required") } : {}),
      ...(!emailPattern.test(address) ? { email: text(address ? "common.field.email" : "common.field.required") } : {}),
    };
    setError(problems);
    if (Object.keys(problems).length > 0) return;
    setBusy(true);
    const result = await addSupplier(orgId, business, address);
    setBusy(false);
    if (result.ok) {
      toast.confirm(text("crewAgreements.add.done", { name: business }));
      close();
      onAdded();
      return;
    }
    const key = crewFailure(result.error);
    setError(answeredAtEmail.has(key) ? { email: text(key) } : { form: text(key) });
  }

  return (
    <Modal open={open} onClose={close} title={text("crewAgreements.add.title")}>
      <form id="add-supplier" noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("crewAgreements.add.lead")}</p>
        <InlineNotice title={text("crewAgreements.add.pilot")} />
        <Field label={text("crewAgreements.add.name")} error={error.name}>
          <TextInput name="name" autoComplete="organization" value={name} onChange={setName} />
        </Field>
        <Field label={text("crewAgreements.add.email")} hint={text("crewAgreements.add.email.hint")} error={error.email}>
          <TextInput name="email" type="email" autoComplete="off" value={email} onChange={setEmail} />
        </Field>
        {error.form && (
          <p role="alert" className="m-0 text-[14px] text-danger-fg">
            {error.form}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" variant="primary" loading={busy}>
            {text("crewAgreements.add.submit")}
          </Button>
          <Button variant="ghost" onClick={close}>
            {text("common.cancel")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
