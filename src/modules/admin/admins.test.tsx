// T8 Beheerders (step B.9, ARCHITECTUUR 3.54), with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AdminLayout from "~/app/AdminLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { ToastProvider } from "~/core/ui";
import AdminAdminsPage from "~/modules/admin/pages/AdminAdminsPage";
import { fakeSupabase } from "~/test/fakeSupabase";

const user = { id: "u1", email: "pascal@kordis.nl" };
const me = { profile_id: "u1", name: "Pascal Meers", email: "pascal@kordis.nl", added_at: "2026-12-20T10:00:00+01:00", has_code: true, is_self: true };
const other = { profile_id: "u2", name: "Sanne Lens", email: "sanne@kordis.nl", added_at: "2026-12-20T12:00:00+01:00", has_code: false, is_self: false };

function open(rpc: Record<string, unknown>) {
  const calls: Array<[string, unknown]> = [];
  const wrapped = Object.fromEntries(
    Object.entries(rpc).map(([name, value]) => [
      name,
      (args: unknown) => {
        calls.push([name, args]);
        return typeof value === "function" ? (value as (a: unknown) => unknown)(args) : value;
      },
    ]),
  );
  fakeSupabase({ user, rpc: { admin_step: "ok", ...wrapped } });
  const router = createMemoryRouter([{ Component: AdminLayout, children: [{ path: "/beheer/beheerders", Component: AdminAdminsPage }] }], {
    initialEntries: ["/beheer/beheerders"],
  });
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return calls;
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

describe("T8 Beheerders (B.9)", () => {
  it("lists the admins with Jij, since when and the code, and offers no removing yourself", async () => {
    open({ admin_admins: [me, other] });
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Beheerders" }).getAttribute("aria-current")).toBe("page");
    const mine = await waitFor(() => {
      const el = document.querySelector('[data-admin="pascal@kordis.nl"]');
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    expect(mine.textContent).toContain("Jij");
    expect(mine.textContent).toContain("Code gekoppeld");
    expect(within(mine).queryByRole("button", { name: "Weghalen" })).toBeNull();
    const theirs = document.querySelector('[data-admin="sanne@kordis.nl"]') as HTMLElement;
    expect(theirs.textContent).toContain("Nog geen code gekoppeld");
    expect(theirs.textContent).toContain("Sinds 20-12-2026");
    expect(within(theirs).getByRole("button", { name: "Weghalen" })).toBeTruthy();
  });

  it("adds an existing account, and says why when it cannot", async () => {
    let added = false;
    const calls = open({
      admin_admins: () => (added ? [me, other] : [me]),
      admin_add_admin: (args: { p_email: string }) => {
        if (args.p_email === "sanne@kordis.nl") {
          added = true;
          return "ok";
        }
        return args.p_email === "pascal@kordis.nl" ? "already" : "no_account";
      },
    });
    const field = await screen.findByLabelText("E-mailadres van het account");
    await userEvent.type(field, "niemand@kordis.nl");
    await userEvent.click(screen.getByRole("button", { name: "Toevoegen" }));
    expect(await screen.findByText("Er is geen account met dit adres. Vraag of diegene zich eerst registreert.")).toBeTruthy();
    await userEvent.clear(field);
    await userEvent.type(field, "pascal@kordis.nl");
    await userEvent.click(screen.getByRole("button", { name: "Toevoegen" }));
    expect(await screen.findByText("Dit account is al beheerder.")).toBeTruthy();
    await userEvent.clear(field);
    await userEvent.type(field, " sanne@kordis.nl ");
    await userEvent.click(screen.getByRole("button", { name: "Toevoegen" }));
    expect(await screen.findByText("sanne@kordis.nl is nu beheerder.")).toBeTruthy();
    await waitFor(() => expect(document.querySelector('[data-admin="sanne@kordis.nl"]')).not.toBeNull());
    expect(calls.filter(([name]) => name === "admin_add_admin").at(-1)![1]).toEqual({ p_email: "sanne@kordis.nl" });
  });

  it("removes another admin after asking, and shows when the database refuses", async () => {
    let gone = false;
    let refuse = false;
    open({
      admin_admins: () => (gone ? [me] : [me, other]),
      admin_remove_admin: () => {
        if (refuse) return "last";
        gone = true;
        return "ok";
      },
    });
    const theirs = await waitFor(() => {
      const el = document.querySelector('[data-admin="sanne@kordis.nl"]');
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    refuse = true;
    await userEvent.click(within(theirs).getByRole("button", { name: "Weghalen" }));
    let dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("Sanne Lens kan dan niet meer in het beheer. Dat geldt meteen.");
    await userEvent.click(within(dialog).getByRole("button", { name: "Weghalen" }));
    expect(await screen.findByText("Je kunt de laatste beheerder niet weghalen.")).toBeTruthy();
    refuse = false;
    await userEvent.click(within(document.querySelector('[data-admin="sanne@kordis.nl"]') as HTMLElement).getByRole("button", { name: "Weghalen" }));
    dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Weghalen" }));
    expect(await screen.findByText("Sanne Lens is geen beheerder meer.")).toBeTruthy();
    await waitFor(() => expect(document.querySelector('[data-admin="sanne@kordis.nl"]')).toBeNull());
  });
});
