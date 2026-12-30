import "~/core/i18n/signing";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { CommitRecords } from "~/core/patterns";
import { Button, Card, Checkbox, cx, Disclosure, Field, focusRing, InlineNotice, TextInput } from "~/core/ui";

export interface SignFormProps {
  defaultName: string;
  email: string;
  /** Whether he scrolled to the end of the text. Not there yet, the first click asks whether he read it. */
  readToEnd: boolean;
  onSign: (name: string) => Promise<string | null>;
  /** Ik teken niet, right under Ondertekenen. Left out once he said he will not sign. */
  onDecline?: () => void;
  /** A standing agreement signs with Akkoord en tekenen (O.34); everything else with Ondertekenen. */
  standing?: boolean;
}

/**
 * Ondertekenen (D3 4): his name, which he may correct, and the box that he read it. What is recorded and what a
 * signature is here stand in one line that opens (O.34, D3 3.5). A failure keeps the form, with one sentence of
 * what to do. The button runs over the whole width (KORDIS-DESIGN 11.11), with Ik teken niet as a text link under it.
 */
export function SignForm({ defaultName, email, readToEnd, onSign, onDecline, standing = false }: SignFormProps) {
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
    <section data-sign-form="">
      <Card>
        <div className="flex flex-col gap-5">
          <div className="grid gap-4">
            <Field label={text("sign.name")} hint={text("sign.name.hint")} error={nameError}>
              <TextInput name="signer-name" autoComplete="name" value={name} onChange={setName} />
            </Field>
          </div>
          {/* The sentence stands once, next to the box; the error under it, lined up with the sentence. */}
          <div className="flex flex-col gap-1.5">
            <Checkbox name="signer-agree" checked={agreed} onChange={setAgreed}>
              {text("sign.agree")}
            </Checkbox>
            {tried && !agreed && (
              <p role="alert" className="m-0 pl-[26px] text-[12px] leading-4 text-alert-fg">
                {text("sign.agree.error")}
              </p>
            )}
          </div>
          {askedRead && !readToEnd && <InlineNotice title={text("sign.unread")} />}
          {problem && (
            <div role="alert">
              <InlineNotice variant="alert" title={problem} />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Button variant="primary" size="lg" block loading={busy} onClick={() => void submit()}>
              {text(standing ? "sign.submit.standing" : "sign.submit")}
            </Button>
            {onDecline && (
              <button
                type="button"
                onClick={onDecline}
                className={cx(
                  focusRing,
                  "mx-auto mt-1 cursor-pointer rounded-sm border-0 bg-transparent p-0 text-[14px] font-medium text-interactive hover:underline",
                )}
              >
                {text("sign.decline")}
              </button>
            )}
          </div>
          <div data-sign-what="">
            <Disclosure summary={text("sign.what")}>
              <div className="mt-3 flex flex-col gap-3">
                <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("sign.what.body")}</p>
                <CommitRecords action="document.sign" values={{ name: name.trim(), email }} />
              </div>
            </Disclosure>
          </div>
        </div>
      </Card>
    </section>
  );
}
