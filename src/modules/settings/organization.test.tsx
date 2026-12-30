// Instellingen, Onderneming (H2, step 0.9), with a pretend Supabase and pretend functions.
import { render as baseRender, screen, waitFor } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Organization } from "~/core/auth/organization";
import type { PageBar } from "~/core/layout";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import { ToastProvider } from "~/core/ui";
import { OrgDetailsForm } from "~/modules/settings/components/OrgDetailsForm";
import { RegistrationBlock } from "~/modules/settings/components/RegistrationBlock";
import { pickOption } from "~/test/pickOption";

const render = (element: ReactElement) =>
  baseRender(<ToastProvider>{element}</ToastProvider>);

/** What the shell does with Opslaan, as a plain button: the page puts it under the cards. */
const frame = (content: ReactNode, bar: PageBar) => (
  <>
    {content}
    <button type="button" disabled={bar.primary.disabled} onClick={bar.primary.onClick}>
      {bar.primary.label}
    </button>
  </>
);

const org = (extra: Partial<Organization> = {}): Organization => ({
  id: "11111111-1111-4111-8111-111111111111",
  kind: "company",
  name: "De Wit Licht",
  tradeName: null,
  countryCode: "NL",
  registrationKind: "kvk",
  registrationNumber: "12345678",
  registrationVerifiedAt: null,
  tradeRegisterNumber: null,
  vatNumber: null,
  addressLine: null,
  postalCode: null,
  city: null,
  businessEmail: null,
  businessPhone: null,
  signerName: null,
  signerTitle: null,
  ...extra,
});

function fakeFunctions(
  answer: (name: string, body: Record<string, unknown>) => unknown,
) {
  const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const name = url.split("/").pop()!;
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      calls.push({ name, body });
      return new Response(JSON.stringify(answer(name, body)));
    }),
  );
  setSupabaseForTest({
    auth: {
      getSession: async () => ({ data: { session: { access_token: "jwt" } } }),
    },
  } as unknown as KordisClient);
  return calls;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  setSupabaseForTest(undefined);
});

describe("Onderneming (H2)", () => {
  it("found at the KvK: checked, and the name and address can be taken over", async () => {
    fakeFunctions(() => ({
      ok: true,
      data: {
        state: "verified",
        at: "2026-12-20T10:00:00Z",
        kvk: {
          name: "De Wit Licht B.V.",
          addressLine: "Kade 12",
          postalCode: "3011AB",
          city: "Rotterdam",
        },
      },
    }));
    let verified: string | null = null;
    let adopted: unknown = null;
    render(
      <RegistrationBlock
        org={org()}
        numberLabel="KvK-nummer"
        onVerified={(at) => (verified = at)}
        onAdopt={(kvk) => (adopted = kvk)}
      />,
    );
    expect(screen.getByText("Nog niet gecontroleerd")).toBeTruthy();
    await userEvent.click(
      screen.getByRole("button", { name: "Controleren bij de KvK" }),
    );
    expect(
      await screen.findByText(
        "Bij de KvK staat: De Wit Licht B.V., Kade 12, 3011AB Rotterdam.",
      ),
    ).toBeTruthy();
    expect(verified).toBe("2026-12-20T10:00:00Z");
    await userEvent.click(
      screen.getByRole("button", { name: /Neem de naam en het adres over/ }),
    );
    expect(adopted).toMatchObject({
      name: "De Wit Licht B.V.",
      city: "Rotterdam",
    });
  });

  it("says which of the two when the check does not work, and once a day", async () => {
    for (const [state, words] of [
      ["notFound", "Dit nummer staat niet bij de KvK. Kijk of het klopt."],
      [
        "unavailable",
        "De KvK is nu niet bereikbaar. Je kunt gewoon verder, we proberen het later opnieuw.",
      ],
      ["daily", "Controleren kan een keer per dag."],
    ] as const) {
      fakeFunctions(() => ({ ok: true, data: { state } }));
      const { unmount } = render(
        <RegistrationBlock
          org={org()}
          numberLabel="KvK-nummer"
          onVerified={() => undefined}
          onAdopt={() => undefined}
        />,
      );
      await userEvent.click(
        screen.getByRole("button", { name: "Controleren bij de KvK" }),
      );
      expect(await screen.findByText(words)).toBeTruthy();
      unmount();
    }
  });

  it("a foreign number has no check and no button", () => {
    render(
      <RegistrationBlock
        org={org({
          countryCode: "BE",
          registrationKind: "kbo",
          registrationNumber: "0123456789",
        })}
        numberLabel="Ondernemingsnummer"
        onVerified={() => undefined}
        onAdopt={() => undefined}
      />,
    );
    expect(
      screen.getByText("Een nummer uit dit land controleren we nog niet."),
    ).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("the country only through the function: the numbers follow the country, a wrong one is refused at the field", async () => {
    const calls = fakeFunctions(() => ({ ok: true, data: {} }));
    let changed = false;
    render(
      <RegistrationBlock
        org={org()}
        numberLabel="KvK-nummer"
        onVerified={() => undefined}
        onAdopt={() => undefined}
        onCountryChanged={() => (changed = true)}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Land of nummer wijzigen" }),
    );
    expect(
      screen.queryByRole("button", { name: "Land of nummer wijzigen" }),
    ).toBeNull();
    await pickOption(userEvent, 
      screen.getByLabelText("Land van vestiging"),
      "Belgie",
    );
    await userEvent.type(screen.getByLabelText("Ondernemingsnummer"), "1234");
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(
      await screen.findByText("Een ondernemingsnummer heeft tien cijfers."),
    ).toBeTruthy();
    expect(calls).toHaveLength(0);
    await userEvent.clear(screen.getByLabelText("Ondernemingsnummer"));
    await userEvent.type(
      screen.getByLabelText("Ondernemingsnummer"),
      "0123.456.789",
    );
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() => expect(changed).toBe(true));
    expect(
      screen.getByText(
        "De gegevens zijn opgeslagen. Ze gelden voor nieuwe documenten.",
      ),
    ).toBeTruthy();
    expect(calls[0]).toMatchObject({
      name: "update-registration",
      body: { country: "BE", registrationNumber: "0123.456.789" },
    });
  });

  it("saves the details in one go; a new name says signed documents keep the old one", async () => {
    const updates: unknown[] = [];
    setSupabaseForTest({
      from: () => ({
        update: (values: unknown) => (
          updates.push(values),
          {
            eq: () => ({
              select: async () => ({ data: [{ id: "x" }], error: null }),
            }),
          }
        ),
      }),
    } as unknown as KordisClient);
    const o = org();
    render(
      <OrgDetailsForm
        orgId={o.id}
        details={o}
        onSaved={() => undefined}
        frame={frame}
      />,
    );
    // Opslaan can be chosen once something changed (KORDIS-DESIGN 11.9).
    expect(
      (screen.getByRole("button", { name: "Opslaan" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    await userEvent.type(screen.getByLabelText(/Handelsnaam/), "Wit Licht");
    expect(
      (screen.getByRole("button", { name: "Opslaan" }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
    await userEvent.type(screen.getByLabelText("Plaats"), "Rotterdam");
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(
      await screen.findByText(
        "De gegevens zijn opgeslagen. Ze gelden voor nieuwe documenten.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Getekende documenten en vastgelegde dossiers houden de oude naam.",
      ),
    ).toBeTruthy();
    expect(updates[0]).toMatchObject({
      name: "De Wit Licht",
      trade_name: "Wit Licht",
      city: "Rotterdam",
      signer_name: null,
    });
    expect(screen.getAllByText("Wit Licht").length).toBeGreaterThan(0);
  });

  it("an empty name and a wrong address for business are refused at the field", async () => {
    const updates: unknown[] = [];
    setSupabaseForTest({
      from: () => ({ update: (v: unknown) => (updates.push(v), {}) }),
    } as unknown as KordisClient);
    const o = org();
    render(
      <OrgDetailsForm
        orgId={o.id}
        details={o}
        onSaved={() => undefined}
        frame={frame}
      />,
    );
    await userEvent.clear(screen.getByLabelText("Naam"));
    await userEvent.type(
      screen.getByLabelText(/E-mailadres voor zaken/),
      "geen-adres",
    );
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText("Vul dit in.")).toBeTruthy();
    expect(
      screen.getByText("Vul een e-mailadres in, zoals naam@bedrijf.nl."),
    ).toBeTruthy();
    expect(updates).toHaveLength(0);
  });

  it("taking over from the KvK fills the form, and Opslaan saves it", async () => {
    const updates: unknown[] = [];
    setSupabaseForTest({
      from: () => ({
        update: (values: unknown) => (
          updates.push(values),
          {
            eq: () => ({
              select: async () => ({ data: [{ id: "x" }], error: null }),
            }),
          }
        ),
      }),
    } as unknown as KordisClient);
    const o = org();
    render(
      <OrgDetailsForm
        orgId={o.id}
        details={o}
        onSaved={() => undefined}
        frame={frame}
        registration={(adopt) => (
          <button
            type="button"
            onClick={() =>
              adopt({
                name: "De Wit Licht B.V.",
                addressLine: "Kade 12",
                postalCode: "3011AB",
                city: "Rotterdam",
              })
            }
          >
            Neem over
          </button>
        )}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Neem over" }));
    expect((screen.getByLabelText("Plaats") as HTMLInputElement).value).toBe(
      "Rotterdam",
    );
    expect(updates).toHaveLength(0);
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() =>
      expect(updates[0]).toMatchObject({
        name: "De Wit Licht B.V.",
        address_line: "Kade 12",
        postal_code: "3011AB",
        city: "Rotterdam",
      }),
    );
  });
});
