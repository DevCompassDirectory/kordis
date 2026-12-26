// Collega uitnodigen (H3 4): an address and a role; invite-member sends the link to D1. For a medewerker also the
// roles on the work, from Onze rollen, that hold once he accepts (J6, ARCHITECTUUR 3.99). Eigen personeel opens
// this dialog with ?uitnodigen=medewerker, the role chosen.
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { type InviteRole, inviteMember, inviteRoles } from "~/core/auth/team";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { RolePicker } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import { Button, Field, Modal, Select, TextInput, useToast } from "~/core/ui";
import { roleCanKey, roleKey } from "~/modules/settings/components/team/roles";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InviteMember({
  orgId,
  supplies = false,
  onInvited,
}: {
  orgId: string;
  /** Crew leveren is on: the line to Mijn crew. */ supplies?: boolean;
  onInvited: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const asked = params.get("uitnodigen") === "medewerker";
  const [open, setOpen] = useState(asked);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InviteRole>(asked ? "employee" : "planner");
  const [workRoles, setWorkRoles] = useState<string[]>([]);
  // A crewlid is invited at Mijn crew (J13), with his roles there.
  const roles = useQuery({
    queryKey: ["workRoles", orgId],
    queryFn: () => fetchWorkRoles(orgId),
    enabled: open && role === "employee",
  });

  // The address asked for the dialog once; it opened with the first render, so take the question away.
  useEffect(() => {
    if (asked) setParams({}, { replace: true });
  }, [asked, setParams]);
  const [error, setError] = useState<{ email?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  function close() {
    setOpen(false);
    setEmail("");
    setRole("planner");
    setWorkRoles([]);
    setError({});
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!emailPattern.test(address))
      return setError({
        email: text(address ? "common.field.email" : "common.field.required"),
      });
    setBusy(true);
    const result = await inviteMember(
      orgId,
      address,
      role,
      role === "employee" ? workRoles : [],
    );
    setBusy(false);
    if (result.ok) {
      toast.confirm(text("settings.team.invite.sent", { email: address }));
      close();
      onInvited();
      return;
    }
    if (result.error.code === "conflict")
      return setError({ email: text("settings.team.invite.conflict") });
    setError({ form: text("common.error.generic") });
  }

  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        {text("settings.team.invite")}
      </Button>
      <Modal
        open={open}
        onClose={close}
        title={text("settings.team.invite")}
        footer={
          <>
            <Button onClick={close}>{text("common.cancel")}</Button>
            <Button
              variant="primary"
              loading={busy}
              type="submit"
              form="invite-member"
            >
              {text("settings.team.invite.submit")}
            </Button>
          </>
        }
      >
        <form
          id="invite-member"
          noValidate
          onSubmit={(event) => void submit(event)}
          className="flex flex-col gap-4"
        >
          <Field label={text("settings.team.invite.email")} error={error.email}>
            <TextInput
              name="email"
              type="email"
              autoComplete="off"
              value={email}
              onChange={setEmail}
            />
          </Field>
          <Field
            label={text("settings.team.invite.role")}
            hint={text(roleCanKey[role])}
          >
            <Select<InviteRole>
              name="role"
              value={role}
              onChange={setRole}
              options={inviteRoles.map((value) => ({
                value,
                label: text(roleKey[value]),
              }))}
            />
          </Field>
          {role === "employee" && (
            <>
              <p className="m-0 text-[13px] leading-5 text-text-secondary">
                {text("settings.team.invite.employee")}
              </p>
              {(roles.data ?? []).length > 0 && (
                <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
                  <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">
                    {text("settings.team.invite.workRoles")}
                  </legend>
                  <p className="m-0 text-[13px] leading-5 text-text-secondary">
                    {text("settings.team.invite.workRoles.hint")}
                  </p>
                  <RolePicker
                    roles={(roles.data ?? []).map((r) => ({
                      id: r.id,
                      name: r.name,
                    }))}
                    value={workRoles}
                    onChange={setWorkRoles}
                  />
                </fieldset>
              )}
            </>
          )}
          {supplies && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("settings.team.invite.crew")}{" "}
              <Link to={href("crew")}>
                {text("settings.team.invite.crew.link")}
              </Link>
            </p>
          )}
          {error.form && (
            <p role="alert" className="m-0 text-[14px] text-danger-fg">
              {error.form}
            </p>
          )}
        </form>
      </Modal>
    </>
  );
}
