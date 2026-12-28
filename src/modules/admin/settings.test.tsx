// T9 Instellingen (step B.10, ARCHITECTUUR 3.55), with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AdminLayout from "~/app/AdminLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import AdminSettingsPage from "~/modules/admin/pages/AdminSettingsPage";
import { settingGroups } from "~/modules/admin/settingGroups";
import { fakeSupabase } from "~/test/fakeSupabase";

const user = { id: "u1", email: "pascal@kordis.nl" };
const at = "2026-12-20T10:00:00+01:00";

function settings(response = 5) {
  return settingGroups.flatMap(({ group, keys }) =>
    keys.map(({ key }) => ({
      key,
      value: key === "booking_response_days" ? response : key === "project_delete_enabled" ? 1 : 30,
      min_value: group === "retention" ? null : 1,
      max_value: group === "retention" ? null : 30,
      editable: group !== "retention",
      updated_at: at,
    })),
  );
}

function open(save: (args: { p_key: string; p_value: number }) => string) {
  let response = 5;
  const saves: Array<{ p_key: string; p_value: number }> = [];
  fakeSupabase({
    user,
    rpc: {
      admin_step: "ok",
      admin_settings: () => settings(response),
      admin_set_setting: (args: { p_key: string; p_value: number }) => {
        saves.push(args);
        const answer = save(args);
        if (answer === "ok") response = args.p_value;
        return answer;
      },
    },
  });
  const router = createMemoryRouter([{ Component: AdminLayout, children: [{ path: "/beheer/instellingen", Component: AdminSettingsPage }] }], {
    initialEntries: ["/beheer/instellingen"],
  });
  render(<RouterProvider router={router} />);
  return saves;
}

function row(key: string) {
  return document.querySelector(`[data-setting="${key}"]`) as HTMLElement;
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

describe("T9 Instellingen (B.10)", () => {
  it("names every setting of the database in a group, twelve to change and seven retention periods", () => {
    const keys = settingGroups.flatMap((g) => g.keys.map((k) => k.key));
    expect(new Set(keys).size).toBe(19);
    expect(settingGroups.find((g) => g.group === "retention")!.keys).toHaveLength(7);
  });

  it("zet Projecten verwijderen met een schakelaar uit, en bewaart 0 (3.141)", async () => {
    const saves = open(() => "ok");
    await waitFor(() => expect(row("project_delete_enabled")).not.toBeNull());
    expect(screen.getByText("Pilot")).toBeTruthy();
    expect(screen.getByText("Zet dit uit voor de eerste betaalde klant.")).toBeTruthy();
    const toggle = within(row("project_delete_enabled")).getByRole("switch");
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    await userEvent.click(toggle);
    await waitFor(() => expect(saves).toEqual([{ p_key: "project_delete_enabled", p_value: 0 }]));
    expect(within(row("project_delete_enabled")).getByRole("switch").getAttribute("aria-checked")).toBe("false");
  });

  it("shows the four groups; a retention period has no field and says why", async () => {
    open(() => "ok");
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Instellingen" }).getAttribute("aria-current")).toBe("page");
    await waitFor(() => expect(row("booking_response_days")).not.toBeNull());
    for (const title of ["Termijnen", "Links", "Herinneringen", "Bewaren"]) expect(screen.getByText(title)).toBeTruthy();
    expect(row("booking_response_days").textContent).toContain("Reactietermijn op een uitnodiging");
    expect(row("booking_response_days").textContent).toContain("Van 1 tot 30 dagen.");
    expect(row("fast_route_max_gap_months").textContent).toContain("Van 1 tot 30 maanden.");
    const kept = row("retention_days_contact");
    expect(kept.textContent).toContain("30 dagen");
    expect(within(kept).queryByRole("textbox")).toBeNull();
    expect(within(kept).queryByRole("button")).toBeNull();
    expect(screen.getByText("Staat in de privacyverklaring. Wijzigen gaat met een nieuwe versie.")).toBeTruthy();
  });

  it("saves a value within the bounds, and refuses one outside them before and after asking the database", async () => {
    const saves = open((args) => (args.p_value === 29 ? "out_of_range" : "ok"));
    await waitFor(() => expect(row("booking_response_days")).not.toBeNull());
    const field = within(row("booking_response_days")).getByLabelText("Dagen");
    const button = within(row("booking_response_days")).getByRole("button", { name: "Opslaan" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    await userEvent.clear(field);
    await userEvent.type(field, "0");
    await userEvent.click(button);
    expect(await within(row("booking_response_days")).findByText("Dit getal valt buiten de grenzen.")).toBeTruthy();
    expect(saves).toHaveLength(0);
    await userEvent.clear(field);
    await userEvent.type(field, "29");
    await userEvent.click(button);
    expect(await within(row("booking_response_days")).findByText("Dit getal valt buiten de grenzen.")).toBeTruthy();
    await userEvent.clear(field);
    await userEvent.type(field, "7");
    await userEvent.click(button);
    await waitFor(() => expect((within(row("booking_response_days")).getByLabelText("Dagen") as HTMLInputElement).value).toBe("7"));
    expect(saves.at(-1)).toEqual({ p_key: "booking_response_days", p_value: 7 });
  });
});
