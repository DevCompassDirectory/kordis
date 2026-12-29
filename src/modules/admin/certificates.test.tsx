// T3 Soorten certificaten (step B.5, FLOWS BH-4, ARCHITECTUUR 3.58), with a pretend Supabase.
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AdminLayout from "~/app/AdminLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import AdminCertificatesPage from "~/modules/admin/pages/AdminCertificatesPage";
import { fakeSupabase } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const user = { id: "u1", email: "pascal@kordis.nl" };

function open(names = [{ name: "Hoogwerker IPAF", chosen: 4, people: 2 }, { name: "Duikbrevet", chosen: 1, people: 1 }], add: (args: Record<string, unknown>) => string = () => "hoogwerker_ipaf") {
  let current = names;
  const types = [
    { key: "vca_basic", name: "VCA Basis", group_key: "safety", typical_validity_months: 120, sort_order: 10, in_use: 7 },
    { key: "aerial_platform", name: "Hoogwerker", group_key: "height", typical_validity_months: null, sort_order: 20, in_use: 2 },
    { key: "other", name: "Anders, met een eigen naam", group_key: "other", typical_validity_months: null, sort_order: 999, in_use: 0 },
  ];
  const fake = fakeSupabase({
    user,
    rpc: {
      admin_step: "ok",
      admin_certificate_types: () => types,
      admin_custom_certificate_names: () => current,
      admin_link_custom_name: (args: { p_name: string }) => {
        current = current.filter((n) => n.name !== args.p_name);
        return "ok";
      },
      admin_add_certificate_type: (args: Record<string, unknown>) => {
        const answer = add(args);
        if (answer !== "exists") current = current.filter((n) => n.name !== args.p_link_name);
        return answer;
      },
    },
  });
  const router = createMemoryRouter([{ Component: AdminLayout, children: [{ path: "/beheer/certificaten", Component: AdminCertificatesPage }] }], { initialEntries: ["/beheer/certificaten"] });
  render(<RouterProvider router={router} />);
  return { ...fake, user: userEvent.setup() };
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

describe("T3 Soorten certificaten (B.5)", () => {
  it("shows the own names with how often, and the list per group with how often in use", async () => {
    open();
    expect(await screen.findByText("4 keer gekozen, door 2 mensen")).toBeTruthy();
    expect(screen.getByText("1 keer gekozen")).toBeTruthy();
    expect(document.querySelector("[data-group=safety]")!.textContent).toContain("VCA Basis · meestal 120 maanden geldig");
    expect(document.querySelector("[data-type=vca_basic]")!.textContent).toContain("7 in gebruik");
    expect(within(document.querySelector("aside")!).getByRole("link", { name: /Certificaten/ })).toBeTruthy();
  });

  it("links an own name to a kind in the list, and the name leaves the list", async () => {
    const fake = open();
    await screen.findByText("Duikbrevet");
    const row = document.querySelector('[data-custom-name="Hoogwerker IPAF"]') as HTMLElement;
    await fake.user.click(within(row).getByRole("button", { name: "Koppelen aan een soort" }));
    const dialog = await screen.findByRole("dialog", { name: "Hoogwerker IPAF koppelen" });
    expect(within(dialog).queryByRole("option", { name: "Anders, met een eigen naam" })).toBeNull();
    await fake.user.click(within(dialog).getByRole("button", { name: "Koppelen" }));
    expect(within(dialog).getByText("Kies een soort.")).toBeTruthy();
    await pickOption(fake.user, within(dialog).getByLabelText("Soort uit de lijst"), "Hoogwerker");
    await fake.user.click(within(dialog).getByRole("button", { name: "Koppelen" }));
    expect(await screen.findByText("Hoogwerker IPAF is gekoppeld aan Hoogwerker.")).toBeTruthy();
    expect(fake.calls.find((c) => c.name === "admin_link_custom_name")!.args).toEqual({ p_name: "Hoogwerker IPAF", p_type: "aerial_platform" });
    await screen.findByText("1 keer gekozen");
    expect(document.querySelector('[data-custom-name="Hoogwerker IPAF"]')).toBeNull();
  });

  it("adds a new kind from an own name: filled in, and the name is linked with it", async () => {
    const fake = open();
    await screen.findByText("Duikbrevet");
    const row = document.querySelector('[data-custom-name="Hoogwerker IPAF"]') as HTMLElement;
    await fake.user.click(within(row).getByRole("button", { name: "Toevoegen als nieuw soort" }));
    const dialog = await screen.findByRole("dialog", { name: "Nieuw soort" });
    expect((within(dialog).getByLabelText("Naam") as HTMLInputElement).value).toBe("Hoogwerker IPAF");
    expect(within(dialog).getByText("Wie Hoogwerker IPAF koos, ziet daarna dit soort.")).toBeTruthy();
    await pickOption(fake.user, within(dialog).getByLabelText("Groep"), "Hoogte");
    fireEvent.change(within(dialog).getByLabelText(/Meestal geldig/), { target: { value: "60" } });
    await fake.user.click(within(dialog).getByRole("button", { name: "Toevoegen" }));
    expect(await screen.findByText("Hoogwerker IPAF staat in de lijst.")).toBeTruthy();
    expect(fake.calls.find((c) => c.name === "admin_add_certificate_type")!.args).toEqual({ p_name: "Hoogwerker IPAF", p_group: "height", p_months: 60, p_link_name: "Hoogwerker IPAF" });
  });

  it("says when the name is taken, and checks the months before asking", async () => {
    const fake = open([], () => "exists");
    expect(await screen.findByText("Er zijn geen eigen namen. Iedereen kiest uit de lijst.")).toBeTruthy();
    await fake.user.click(screen.getAllByRole("button", { name: "Nieuw soort" })[0]!);
    const dialog = await screen.findByRole("dialog", { name: "Nieuw soort" });
    await fake.user.type(within(dialog).getByLabelText("Naam"), "VCA Basis");
    fireEvent.change(within(dialog).getByLabelText(/Meestal geldig/), { target: { value: "500" } });
    await fake.user.click(within(dialog).getByRole("button", { name: "Toevoegen" }));
    expect(within(dialog).getByText("Vul een getal in van 1 tot en met 240.")).toBeTruthy();
    expect(fake.calls.some((c) => c.name === "admin_add_certificate_type")).toBe(false);
    fireEvent.change(within(dialog).getByLabelText(/Meestal geldig/), { target: { value: "" } });
    await fake.user.click(within(dialog).getByRole("button", { name: "Toevoegen" }));
    expect(await within(dialog).findByText("Er is al een soort met deze naam.")).toBeTruthy();
    expect(fake.calls.find((c) => c.name === "admin_add_certificate_type")!.args).toMatchObject({ p_link_name: null, p_months: null });
  });
});
