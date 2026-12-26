// Iemand uitnodigen (E10 4) and Opdrachtgever uitnodigen (F9 4): an address, for a company also a name.
// invite-connection sends the link to D5. During the pilot a zzp'er only reaches a company in Kordis.
// Terms may go along (ARCHITECTUUR 3.66): the company the agreement as discussed, the zzp'er one of his
// own sets or what he fills in himself (P.19, 3.126). They become the first proposal; Kordis fills in nothing.
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import "~/core/i18n/agreement";
import { today } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { checkTerms, emptyTerms, TermsForm, toRow } from "~/core/patterns";
import type { TermsValues } from "~/core/patterns/types";
import {
  Button,
  Checkbox,
  DateInput,
  Field,
  InlineNotice,
  Modal,
  Select,
  TextInput,
  useToast,
} from "~/core/ui";
import { inviteConnection, type Side } from "~/modules/network/network";
import { fetchOwnTerms } from "~/modules/passport";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// The choice of the zzp'er that means: fill in the terms himself, instead of one of his sets.
const OWN = "own";

export function InviteDialog({
  orgId,
  side,
  open,
  onClose,
  onInvited,
}: {
  orgId: string;
  side: Side;
  open: boolean;
  onClose: () => void;
  onInvited: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<{ email?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const company = side === "hiring_org";
  const [withTerms, setWithTerms] = useState(false);
  const [agreement, setAgreement] = useState<{
    name: string;
    effectiveFrom: string | null;
    terms: TermsValues;
  }>({ name: "", effectiveFrom: null, terms: emptyTerms() });
  const [ownTermsId, setOwnTermsId] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const own = useQuery({
    queryKey: ["ownTerms", orgId],
    queryFn: () => fetchOwnTerms(orgId),
    enabled: open && !company,
  });
  const day = today();
  // The fields of an agreement: for a company when it ticks them, for a zzp'er when he fills in himself.
  const fills = company ? withTerms : ownTermsId === OWN;
  const agreementBad =
    fills &&
    (agreement.name.trim() === "" ||
      agreement.effectiveFrom === null ||
      agreement.effectiveFrom < day ||
      Object.keys(checkTerms(agreement.terms, "standing_agreement")).length >
        0);

  function close() {
    setEmail("");
    setName("");
    setError({});
    setWithTerms(false);
    setAgreement({ name: "", effectiveFrom: null, terms: emptyTerms() });
    setOwnTermsId(null);
    setTried(false);
    onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    setTried(true);
    if (!emailPattern.test(address))
      return setError({
        email: text(address ? "common.field.email" : "common.field.required"),
      });
    if (agreementBad) return setError({});
    const terms = fills
      ? {
          name: agreement.name.trim(),
          effectiveFrom: agreement.effectiveFrom!,
          terms: toRow(agreement.terms),
        }
      : !company && ownTermsId
        ? { ownTermsId }
        : undefined;
    setBusy(true);
    const result = await inviteConnection({
      orgId,
      side,
      email: address,
      ...(company && name.trim() ? { name: name.trim() } : {}),
      ...(terms ? { terms } : {}),
    });
    setBusy(false);
    if (result.ok) {
      toast.confirm(
        text(company ? "network.invite.sent" : "clients.invite.sent", {
          email: address,
        }),
      );
      close();
      onInvited();
      return;
    }
    const { code, reason } = result.error;
    if (code === "conflict" && reason === "no_company")
      return setError({ email: text("clients.invite.noCompany") });
    if (code === "conflict")
      return setError({
        email: company
          ? text("network.invite.exists", { email: address })
          : text("clients.invite.exists"),
      });
    if (code === "invalid_input" && result.error.field === "terms")
      return setError({ form: text("common.state.failed.body") });
    if (code === "invalid_input" && reason === "self")
      return setError({
        email: text(company ? "network.invite.self" : "clients.invite.self"),
      });
    setError({ form: text("common.error.generic") });
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={text(company ? "network.invite.title" : "clients.invite.title")}
    >
      <form
        id="invite-connection"
        noValidate
        onSubmit={(event) => void submit(event)}
        className="flex flex-col gap-4"
      >
        {company && (
          <Field label={text("network.invite.name")}>
            <TextInput
              name="name"
              autoComplete="off"
              value={name}
              onChange={setName}
            />
          </Field>
        )}
        <Field
          label={text(
            company ? "network.invite.email" : "clients.invite.email",
          )}
          error={error.email}
        >
          <TextInput
            name="email"
            type="email"
            autoComplete="off"
            value={email}
            onChange={setEmail}
          />
        </Field>
        {company && (
          <Checkbox
            name="with-terms"
            checked={withTerms}
            onChange={setWithTerms}
          >
            {text("network.invite.withTerms")}
          </Checkbox>
        )}
        {!company && (
          <Field label={text("clients.invite.terms")}>
            <Select
              name="own-terms"
              value={ownTermsId ?? ""}
              onChange={(value) => setOwnTermsId(value || null)}
              options={[
                { value: "", label: text("clients.invite.noTerms") },
                { value: OWN, label: text("agreement.offer.own") },
                ...(own.data ?? []).map((set) => ({
                  value: set.id,
                  label: set.name,
                })),
              ]}
            />
          </Field>
        )}
        {fills && (
          <div
            data-invite-terms
            className="flex flex-col gap-4 border-t border-border-subtle pt-4"
          >
            <p className="m-0 text-[14px] text-text-secondary">
              {text(
                company ? "agreement.form.company" : "agreement.form.worker",
                { name: name.trim() || email.trim() },
              )}
            </p>
            <Field
              label={text("agreement.name")}
              hint={text("agreement.name.hint")}
              error={
                tried && agreement.name.trim() === ""
                  ? text("agreement.name.error")
                  : undefined
              }
            >
              <TextInput
                name="agreement-name"
                value={agreement.name}
                onChange={(value) =>
                  setAgreement({ ...agreement, name: value })
                }
              />
            </Field>
            <Field
              label={text("agreement.effectiveFrom")}
              error={
                tried &&
                (agreement.effectiveFrom === null ||
                  agreement.effectiveFrom < day)
                  ? text("agreement.effectiveFrom.error")
                  : undefined
              }
            >
              <DateInput
                name="agreement-effective-from"
                value={agreement.effectiveFrom}
                min={day}
                onChange={(value) =>
                  setAgreement({ ...agreement, effectiveFrom: value })
                }
              />
            </Field>
            <TermsForm
              value={agreement.terms}
              onChange={(terms) => setAgreement({ ...agreement, terms })}
              context="standing_agreement"
              errors={
                tried ? checkTerms(agreement.terms, "standing_agreement") : {}
              }
            />
          </div>
        )}
        {!company && <InlineNotice title={text("clients.invite.pilot")} />}
        {error.form && (
          <p role="alert" className="m-0 text-[14px] text-danger-fg">
            {error.form}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" variant="primary" loading={busy}>
            {text(company ? "network.invite.submit" : "clients.invite.submit")}
          </Button>
          <Button variant="ghost" onClick={close}>
            {text("common.cancel")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
