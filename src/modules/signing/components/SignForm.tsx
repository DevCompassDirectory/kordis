import "~/core/i18n/signing";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { CommitRecords } from "~/core/patterns";
import {
  Button,
  Card,
  Checkbox,
  Disclosure,
  Field,
  InlineNotice,
  TextInput,
} from "~/core/ui";

export interface SignFormProps {
  defaultName: string;
  email: string;
  /** Whether he scrolled to the end of the text. Not there yet, the first click asks whether he read it. */
  readToEnd: boolean;
  onSign: (name: string) => Promise<string | null>;
  /** Ik teken niet, right under Ondertekenen. Left out once he said he will not sign. */
  onDecline?: () => void;
}

/**
 * Ondertekenen (D3 4): his name, which he may correct, and the box that he read it. What is recorded stands
 * here before he signs. A failure keeps the form, with one sentence of what to do. The button runs over the
 * whole width (KORDIS-DESIGN 11.11), with Ik teken niet right under it.
 */
export function SignForm({
  defaultName,
  email,
  readToEnd,
  onSign,
  onDecline,
}: SignFormProps) {
  const text = useText();
  const [name, setName] = useState(defaultName);
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const [askedRead, setAskedRead] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const nameError =
    tried && name.trim().length < 2 ? text("common.field.required") : undefined;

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
    <section data-sign-form="">
      <Card>
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={text("sign.name")}
              hint={text("sign.name.hint")}
              error={nameError}
            >
              <TextInput
                name="signer-name"
                autoComplete="name"
                value={name}
                onChange={setName}
              />
            </Field>
          </div>
          {/* The sentence stands once, next to the box; the error under it, lined up with the sentence. */}
          <div className="flex flex-col gap-1.5">
            <Checkbox name="signer-agree" checked={agreed} onChange={setAgreed}>
              {text("sign.agree")}
            </Checkbox>
            {tried && !agreed && (
              <p
                role="alert"
                className="m-0 pl-[26px] text-[12px] leading-4 text-alert-fg"
              >
                {text("sign.agree.error")}
              </p>
            )}
          </div>
          <CommitRecords
            action="document.sign"
            values={{ name: name.trim(), email }}
          />
          {askedRead && !readToEnd && (
            <InlineNotice title={text("sign.unread")} />
          )}
          {problem && (
            <div role="alert">
              <InlineNotice variant="alert" title={problem} />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              size="lg"
              block
              loading={busy}
              onClick={() => void submit()}
            >
              {text("sign.submit")}
            </Button>
            {onDecline && (
              <Button variant="ghost" block onClick={onDecline}>
                {text("sign.decline")}
              </Button>
            )}
          </div>
          <Disclosure summary={text("sign.what")}>
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("sign.what.body")}
            </p>
          </Disclosure>
        </div>
      </Card>
    </section>
  );
}
