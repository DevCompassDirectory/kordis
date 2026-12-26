// Modules en abonnement (H4, step 0.11), with a pretend Supabase and a pretend enable-hiring.
import {
  render as baseRender,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildNavigation } from "~/app/navigation";
import type { ActiveParty } from "~/core/auth/activeParty";
import { fetchPlan, type Plan } from "~/core/auth/hiring";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import { ToastProvider } from "~/core/ui";
import { CrewBlock } from "~/modules/settings/components/modules/CrewBlock";
import { HireBlock } from "~/modules/settings/components/modules/HireBlock";
import { modulesParts } from "~/modules/settings/components/modules/parts";

const render = (element: ReactElement) =>
  baseRender(<ToastProvider>{element}</ToastProvider>);
const orgId = "11111111-1111-4111-8111-111111111111";
const plan = (extra: Partial<Plan> = {}): Plan => ({
  kind: "sole_trader",
  canHostProjects: false,
  canSupplyCrew: false,
  crewSupplySince: null,
  freeLeft: 10,
  core: null,
  ...extra,
});

function fake(options: { rpc?: string } = {}) {
  const calls: Array<{ name: string; body: unknown }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      calls.push({
        name: url.split("/").pop()!,
        body: JSON.parse(String(init.body)),
      });
      return new Response(JSON.stringify({ ok: true, data: {} }));
    }),
  );
  setSupabaseForTest({
    auth: {
      getSession: async () => ({ data: { session: { access_token: "jwt" } } }),
    },
    rpc: async (name: string, body: unknown) => (
      calls.push({ name, body }),
      { data: options.rpc ?? "ok", error: null }
    ),
  } as unknown as KordisClient);
  return calls;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  setSupabaseForTest(undefined);
});

describe("Modules en abonnement (H4)", () => {
  it("a sole trader who turns hiring on gets four parts in his menu, the planbord among them (J5)", () => {
    const base: ActiveParty = {
      orgId,
      name: "Z",
      kind: "sole_trader",
      canHostProjects: false,
      role: "owner",
      entitlements: [],
    };
    const before = buildNavigation(base).map((i) => i.route);
    const after = buildNavigation({ ...base, canHostProjects: true }).map(
      (i) => i.route,
    );
    expect(after.filter((r) => !before.includes(r))).toHaveLength(4);
    expect(after).toContain("planBoard");
  });

  it("Aanzetten only after the tick, through enable-hiring", async () => {
    const calls = fake();
    let changed = false;
    render(
      <HireBlock
        orgId={orgId}
        plan={plan()}
        onChanged={() => (changed = true)}
      />,
    );
    expect(
      screen.getByText(/De eerste tien dossiers zijn gratis/),
    ).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Aanzetten" }));
    const confirm = screen
      .getAllByRole("button", { name: "Aanzetten" })
      .at(-1)! as HTMLButtonElement;
    expect(confirm.disabled).toBe(true);
    expect(
      screen
        .getByRole("link", { name: "Lees de verwerkersovereenkomst" })
        .getAttribute("href"),
    ).toBe("/verwerkersovereenkomst");
    await userEvent.click(
      screen.getByLabelText("Ik ga akkoord met de verwerkersovereenkomst."),
    );
    await userEvent.click(confirm);
    await waitFor(() => expect(changed).toBe(true));
    expect(calls[0]).toEqual({
      name: "enable-hiring",
      body: { orgId, acceptDpa: true },
    });
    expect(screen.getByText("Zelf mensen inhuren staat aan.")).toBeTruthy();
  });

  it("shows how many free dossiers are left, clearly at two and at none", () => {
    fake();
    const { unmount } = render(
      <HireBlock
        orgId={orgId}
        plan={plan({ canHostProjects: true, freeLeft: 10 })}
        onChanged={() => undefined}
      />,
    );
    expect(screen.getByText("Je hebt nog 10 gratis dossiers.")).toBeTruthy();
    unmount();
    const low = render(
      <HireBlock
        orgId={orgId}
        plan={plan({ canHostProjects: true, freeLeft: 2 })}
        onChanged={() => undefined}
      />,
    );
    expect(
      screen.getByText(
        "Je hebt nog 2 gratis dossiers. Daarna is het € 49,50 per maand.",
      ),
    ).toBeTruthy();
    low.unmount();
    render(
      <HireBlock
        orgId={orgId}
        plan={plan({ canHostProjects: true, freeLeft: 0 })}
        onChanged={() => undefined}
      />,
    );
    expect(
      screen.getByText("Je tien gratis dossiers zijn gebruikt."),
    ).toBeTruthy();
  });

  it("Uitzetten is refused while a job runs, and works otherwise", async () => {
    fake({ rpc: "conflict" });
    const { unmount } = render(
      <HireBlock
        orgId={orgId}
        plan={plan({ canHostProjects: true })}
        onChanged={() => undefined}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Uitzetten" }));
    expect(
      await screen.findByText(
        "Dit kan niet zolang er klussen lopen waar jij opdrachtgever bent.",
      ),
    ).toBeTruthy();
    unmount();
    const calls = fake();
    let changed = false;
    render(
      <HireBlock
        orgId={orgId}
        plan={plan({ canHostProjects: true })}
        onChanged={() => (changed = true)}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Uitzetten" }));
    await waitFor(() => expect(changed).toBe(true));
    expect(calls.at(-1)).toEqual({
      name: "disable_hiring",
      body: { p_org: orgId },
    });
  });

  it("a company in the pilot: the core until its date; after it, nothing holds", async () => {
    const answer = (rows: unknown[]) => {
      const q = {
        select: () => q,
        eq: () => q,
        single: async () => ({
          data: {
            kind: "company",
            can_host_projects: true,
            can_supply_crew: false,
            free_dossiers_used: 0,
          },
          error: null,
        }),
        then: (r: (v: unknown) => void) => r({ data: rows, error: null }),
      };
      return q;
    };
    setSupabaseForTest({
      from: () => answer([{ source: "pilot", valid_until: "2027-10-01" }]),
    } as unknown as KordisClient);
    expect((await fetchPlan(orgId, "2026-12-20")).core).toEqual({
      source: "pilot",
      validUntil: "2027-10-01",
    });
    expect((await fetchPlan(orgId, "2027-10-02")).core).toBeNull();
  });

  it("Uitzetten of Zelf mensen inhuren waits while Crew leveren is on", async () => {
    fake({ rpc: "crew_on" });
    render(
      <HireBlock
        orgId={orgId}
        plan={plan({ canHostProjects: true, canSupplyCrew: true })}
        onChanged={() => undefined}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Uitzetten" }));
    expect(
      await screen.findByText(
        "Zet eerst Crew leveren uit. Daarna kun je Zelf mensen inhuren uitzetten.",
      ),
    ).toBeTruthy();
  });
});

describe("Crew leveren (H4 10)", () => {
  const company = (extra: Partial<Plan> = {}) =>
    plan({
      kind: "company",
      canHostProjects: true,
      core: { source: "pilot", validUntil: "2027-10-01" },
      ...extra,
    });

  it("a sole trader without Zelf mensen inhuren gets the line, and alone no button", () => {
    fake();
    render(
      <CrewBlock orgId={orgId} plan={plan()} onChanged={() => undefined} />,
    );
    expect(
      screen.getByText("Crew leveren kan als Zelf mensen inhuren aanstaat."),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Aanzetten" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Zelf mensen inhuren aanzetten" }),
    ).toBeNull();
  });

  it("on the page, the sole trader gets the button that opens Zelf mensen inhuren", async () => {
    fake();
    let asked = false;
    render(
      <CrewBlock
        orgId={orgId}
        plan={plan()}
        onChanged={() => undefined}
        onEnableHiring={() => (asked = true)}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Zelf mensen inhuren aanzetten" }),
    );
    expect(asked).toBe(true);
  });

  it("Aanzetten asks for no new acceptance and goes through set_crew_supply", async () => {
    const calls = fake();
    let changed = false;
    render(
      <CrewBlock
        orgId={orgId}
        plan={company()}
        onChanged={() => (changed = true)}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Aanzetten" }));
    expect(
      screen.getByText(
        "Er komt geen nieuw akkoord bij. De verwerkersovereenkomst geldt al.",
      ),
    ).toBeTruthy();
    expect(screen.queryByRole("checkbox")).toBeNull();
    await userEvent.click(
      screen.getAllByRole("button", { name: "Aanzetten" }).at(-1)!,
    );
    await waitFor(() => expect(changed).toBe(true));
    expect(calls.at(-1)).toEqual({
      name: "set_crew_supply",
      body: { p_org: orgId, p_on: true },
    });
  });

  it("Uitzetten is refused while a request is open or crew stands on a shift to come", async () => {
    const calls = fake({ rpc: "conflict" });
    render(
      <CrewBlock
        orgId={orgId}
        plan={company({ canSupplyCrew: true })}
        onChanged={() => undefined}
      />,
    );
    expect(
      screen.getByText(
        "Bedrijven die jou als leverancier toevoegen, kunnen crew bij je aanvragen.",
      ),
    ).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Uitzetten" }));
    expect(
      await screen.findByText(
        "Dit kan niet zolang er een aanvraag openstaat, of iemand van je crew op een shift staat die nog moet komen.",
      ),
    ).toBeTruthy();
    expect(calls.at(-1)).toEqual({
      name: "set_crew_supply",
      body: { p_org: orgId, p_on: false },
    });
  });

  it("after cancelling everything stays readable, without a button", () => {
    fake();
    render(
      <CrewBlock
        orgId={orgId}
        plan={company({ core: null })}
        onChanged={() => undefined}
      />,
    );
    expect(
      screen.getByText(
        "Alles van Crew leveren blijft te lezen. Nieuwe aanvragen komen niet binnen.",
      ),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Aanzetten" })).toBeNull();
  });
});

describe("Wat je hebt en Wat je kunt aanzetten (H4)", () => {
  const core = { source: "pilot" as const, validUntil: "2027-10-01" };

  it("a company has the core; Crew leveren stands under Wat je hebt only while it is on", () => {
    expect(
      modulesParts(plan({ kind: "company", canHostProjects: true, core })),
    ).toEqual({ have: ["core"], more: ["crew"] });
    expect(
      modulesParts(
        plan({
          kind: "company",
          canHostProjects: true,
          canSupplyCrew: true,
          core,
        }),
      ),
    ).toEqual({ have: ["core", "crew"], more: [] });
  });

  it("a sole trader: what is off is something to turn on, Zelf mensen inhuren before Crew leveren", () => {
    expect(modulesParts(plan())).toEqual({ have: [], more: ["hire", "crew"] });
    expect(modulesParts(plan({ canHostProjects: true }))).toEqual({
      have: ["hire"],
      more: ["crew"],
    });
    expect(
      modulesParts(plan({ canHostProjects: true, canSupplyCrew: true })),
    ).toEqual({ have: ["hire", "crew"], more: [] });
  });

  it("the buttons of the confirmation stand in its footer: Annuleren, then Aanzetten", async () => {
    fake();
    render(
      <CrewBlock
        orgId={orgId}
        plan={plan({ kind: "company", canHostProjects: true, core })}
        onChanged={() => undefined}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Aanzetten" }));
    const dialog = screen.getByRole("dialog");
    const footer = within(dialog).getByRole("button", {
      name: "Annuleren",
    }).parentElement!;
    expect(
      within(footer)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["Annuleren", "Aanzetten"]);
  });
});
