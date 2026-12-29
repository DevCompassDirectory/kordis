// Team en rollen (H3, step 0.10), with a pretend Supabase.
import {
  render as baseRender,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { TeamMember } from "~/core/auth/team";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import { ToastProvider } from "~/core/ui";
import { MemberList } from "~/modules/settings/components/team/MemberList";
import { RoleRights } from "~/modules/settings/components/team/RoleRights";
import { TransferOwnership } from "~/modules/settings/components/team/TransferOwnership";
import { pickOption } from "~/test/pickOption";

const render = (element: ReactElement) =>
  baseRender(<ToastProvider>{element}</ToastProvider>);
const orgId = "11111111-1111-4111-8111-111111111111";

const member = (extra: Partial<TeamMember>): TeamMember => ({
  profileId: "p",
  firstName: "Petra",
  lastName: "Jansen",
  email: "petra@a.nl",
  role: "planner",
  joinedAt: "2026-11-01T10:00:00Z",
  lastSignInAt: null,
  leadProjects: 0,
  ...extra,
});

const owner = member({
  profileId: "me",
  firstName: "Olga",
  lastName: "de Wit",
  email: "olga@a.nl",
  role: "owner",
  lastSignInAt: "2026-12-20T10:00:00Z",
});

function fakeRpc(
  answers: Record<string, unknown> = {},
  signIn: "ok" | "wrong" = "ok",
) {
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
  setSupabaseForTest({
    rpc: async (name: string, args: Record<string, unknown>) => {
      calls.push({ name, args });
      return { data: name in answers ? answers[name] : "ok", error: null };
    },
    auth: {
      signInWithPassword: async () =>
        signIn === "ok"
          ? { data: { user: { id: "me" }, session: {} }, error: null }
          : { data: {}, error: { code: "invalid_credentials", status: 400 } },
    },
  } as unknown as KordisClient);
  return calls;
}

afterEach(() => {
  setSupabaseForTest(undefined);
  vi.restoreAllMocks();
});

describe("Team en rollen (H3)", () => {
  it("shows each colleague with address, since when and the last sign-in; the owner has no menu", () => {
    fakeRpc();
    render(
      <MemberList
        orgId={orgId}
        orgName="A"
        me="me"
        email="olga@a.nl"
        members={[owner, member({})]}
        onChanged={() => undefined}
        onTransferred={() => undefined}
      />,
    );
    expect(screen.getByText("petra@a.nl")).toBeTruthy();
    expect(screen.getByText(/Nog niet ingelogd/)).toBeTruthy();
    expect(screen.getByText(/Laatst ingelogd op/)).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /Wat je met/ })).toHaveLength(
      1,
    );
  });

  it("a role changes at once through the function, with a confirmation", async () => {
    const calls = fakeRpc();
    let changed = false;
    render(
      <MemberList
        orgId={orgId}
        orgName="A"
        me="me"
        email="olga@a.nl"
        members={[owner, member({})]}
        onChanged={() => (changed = true)}
        onTransferred={() => undefined}
      />,
    );
    await pickOption(userEvent, screen.getByRole("combobox"), "Medewerker");
    await waitFor(() => expect(changed).toBe(true));
    expect(calls[0]).toEqual({
      name: "set_member_role",
      args: { p_org: orgId, p_profile: "p", p_role: "employee" },
    });
    expect(screen.getByText("Petra Jansen is nu medewerker.")).toBeTruthy();
  });

  it("access is revoked only after the confirmation", async () => {
    const calls = fakeRpc();
    render(
      <MemberList
        orgId={orgId}
        orgName="Bedrijf A"
        me="me"
        email="olga@a.nl"
        members={[owner, member({})]}
        onChanged={() => undefined}
        onTransferred={() => undefined}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /Wat je met Petra Jansen/ }),
    );
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Toegang intrekken" }),
    );
    expect(calls).toHaveLength(0);
    expect(
      screen.getByText(/Petra Jansen kan niet meer bij Bedrijf A/),
    ).toBeTruthy();
    await userEvent.click(
      screen.getAllByRole("button", { name: "Toegang intrekken" }).at(-1)!,
    );
    await waitFor(() => expect(calls[0]?.name).toBe("remove_member"));
  });

  it("a project lead without a project is told he sees nothing yet", () => {
    fakeRpc();
    render(
      <MemberList
        orgId={orgId}
        orgName="A"
        me="me"
        email="olga@a.nl"
        members={[owner, member({ role: "project_lead", firstName: "Lars" })]}
        onChanged={() => undefined}
        onTransferred={() => undefined}
      />,
    );
    expect(screen.getByText(/Lars ziet nog niets/)).toBeTruthy();
  });

  it("transfer: a wrong password changes nothing, the right one transfers", async () => {
    const calls = fakeRpc({}, "wrong");
    let done = "";
    const { unmount } = render(
      <TransferOwnership
        open
        onClose={() => undefined}
        orgId={orgId}
        orgName="Bedrijf A"
        member={member({})}
        email="olga@a.nl"
        onDone={(n) => (done = n)}
      />,
    );
    expect(
      screen.getByText(
        /Petra Jansen wordt eigenaar van Bedrijf A. Jij wordt planner./,
      ),
    ).toBeTruthy();
    await userEvent.type(
      screen.getByLabelText("Je wachtwoord"),
      "fout-wachtwoord",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Eigenaarschap overdragen" }),
    );
    expect(await screen.findByText("Dit wachtwoord klopt niet.")).toBeTruthy();
    expect(calls).toHaveLength(0);
    unmount();
    const calls2 = fakeRpc({ transfer_ownership: null });
    render(
      <TransferOwnership
        open
        onClose={() => undefined}
        orgId={orgId}
        orgName="Bedrijf A"
        member={member({})}
        email="olga@a.nl"
        onDone={(n) => (done = n)}
      />,
    );
    await userEvent.type(
      screen.getByLabelText("Je wachtwoord"),
      "goed-wachtwoord-123",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Eigenaarschap overdragen" }),
    );
    await waitFor(() => expect(done).toBe("Petra Jansen"));
    expect(calls2[0]).toEqual({
      name: "transfer_ownership",
      args: { target_org: orgId, new_owner: "p" },
    });
  });

  it("transfer: the button in the footer is the default button of the form, so Enter in the password sends it once", async () => {
    const calls = fakeRpc({ transfer_ownership: null });
    let done = "";
    render(
      <TransferOwnership
        open
        onClose={() => undefined}
        orgId={orgId}
        orgName="Bedrijf A"
        member={member({})}
        email="olga@a.nl"
        onDone={(n) => (done = n)}
      />,
    );
    const button = screen.getByRole("button", {
      name: "Eigenaarschap overdragen",
    }) as HTMLButtonElement;
    const form = button.form!;
    expect(form.id).toBe("transfer-ownership");
    expect(button.type).toBe("submit");
    // On Enter in a field the browser clicks the first submit button that belongs to the form (implicit
    // submission). That is Overdragen in the footer, so nothing else in the form can send it.
    const defaultButton = Array.from(form.elements).find(
      (el) => el instanceof HTMLButtonElement && el.type === "submit",
    );
    expect(defaultButton).toBe(button);
    await userEvent.type(
      screen.getByLabelText("Je wachtwoord"),
      "goed-wachtwoord-123",
    );
    await userEvent.click(defaultButton as HTMLButtonElement);
    await waitFor(() => expect(done).toBe("Petra Jansen"));
    expect(calls.filter((c) => c.name === "transfer_ownership")).toHaveLength(
      1,
    );
  });

  it("the table of rights follows E00", () => {
    render(<RoleRights />);
    expect(
      screen.getByText("Team, onderneming, modules en abonnement"),
    ).toBeTruthy();
    expect(screen.getAllByRole("row")).toHaveLength(27);
    // Berichten (P.14): the chat of a project for the leader on his own projects, for the employee when he stands on
    // it (E00 1), Berichten for all.
    const chat = screen.getByRole("row", { name: /De chat van een project/ });
    expect(
      within(chat)
        .getAllByRole("cell")
        .map((c) => c.textContent),
    ).toEqual(["Ja", "Ja", "Eigen projecten", "Als hij erop staat"]);
    const messages = screen.getByRole("row", { name: /^Berichten/ });
    expect(
      within(messages)
        .getAllByRole("cell")
        .map((c) => c.textContent),
    ).toEqual(["Ja", "Ja", "Ja", "Ja"]);
    expect(
      screen.getByText("Crew leveren: aanvragen beantwoorden en crew beheren"),
    ).toBeTruthy();
  });
});
