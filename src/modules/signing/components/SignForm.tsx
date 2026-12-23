import "~/core/i18n/signing";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { CommitRecords } from "~/core/patterns";
import { Button, Checkbox, Disclosure, Field, InlineNotice, TextInput } from "~/core/ui";

export interface SignFormProps {
  defaultName: string;
  email: string;
  /** Whether he scrolled to the end of the text. Not there yet, the first click asks whether he read it. */
  readToEnd: boolean;
  onSign: (name: string) => Promise<string | null>;
}

/**
 * Ondertekenen (D3 4): his name, which he may correct, and the box that he read it. What is recorded stands
 * here before he signs. A failure keeps the form, with one sentence of what to do.
 */
export function SignForm({ defaultName, email, readToEnd, onSign }: SignFormProps) {
  const text = useText();
  const [name, setName] = useState(defaultName);
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const [askedRead, setAskedRead] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const nameError = tried && name.trim().length < 2 ? text("common.field.required") : undefined;

  async function submit() {
    setTried(true);
    setProblem(null);
    if (name.trim().length < 2 || !agreed) return;
    if (!readToEnd && !askedRead) {
      setAskedRead(true);
      return;
    }
    setBusy(true);
    const failure = await onSign(name.trim());
    setBusy(false);
    setProblem(failure);
  }

  return (
    <section data-sign-form className="flex flex-col gap-5 border-t border-border-subtle pt-6">
      <Field label={text("sign.name")} hint={text("sign.name.hint")} error={nameError}>
        <TextInput name="signer-name" autoComplete="name" value={name} onChange={setName} />
      </Field>
      <Field label={text("sign.agree")} error={tried && !agreed ? text("sign.agree.error") : undefined}>
        <Checkbox name="signer-agree" checked={agreed} onChange={setAgreed}>
          {text("sign.agree")}
        </Checkbox>
      </Field>
      <CommitRecords action="document.sign" values={{ name: name.trim(), email }} />
      {askedRead && !readToEnd && <InlineNotice title={text("sign.unread")} />}
      {problem && (
        <div role="alert">
          <InlineNotice variant="alert" title={problem} />
        </div>
      )}
      <div>
        <Button variant="primary" loading={busy} onClick={() => void submit()}>
          {text("sign.submit")}
        </Button>
      </div>
      <Disclosure summary={text("sign.what")}>
        <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("sign.what.body")}</p>
      </Disclosure>
    </section>
  );
}
