// The step Uitvragen of a project (J16, BOUWPLAN U.4): one list for the whole network, per party the shifts and the
// crew, one send for everyone, and Herinneren per recipient. With a pretend Supabase and pretend functions. Who may
// see and do what is checked in the database (N769 to N773).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { ToastProvider } from "~/core/ui/useToast";
import {
  askPayload,
  checkAsk,
  defaultOff,
  emptyForm,
  type NetSupplier,
  type NetWorker,
  type Network,
  parties,
  type Place,
  remindAsk,
} from "~/modules/asks/asks";
import { AskPanel } from "~/modules/asks/components/AskPanel";
import { fakeSupabase } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const now = new Date("2099-03-01T10:00:00Z");

const place = (shiftId: string, roleId = "r1", day = "2099-06-11", open = 2): Place => ({
  key: `${shiftId}|${roleId}`,
  shiftId,
  endsAt: "2099-06-11T16:00:00Z",
  shiftName: null,
  roleId,
  day,
  startsAt: `${day}T08:00:00Z`,
  roleName: roleId === "r1" ? "Rigger" : "Stagehand",
  shiftLabel: "Opbouw 08:00 tot 17:00",
  whenLabel: `${day} · Opbouw 08:00 tot 17:00`,
  open,
});

const worker = (id: string, name: string, extra: Partial<NetWorker> = {}): NetWorker => ({
  connectionId: id,
  name,
  orgId: null,
  businessName: null,
  standing: false,
  roleIds: ["r1"],
  shifts: [
    { shiftId: "s1", answer: "can", onProject: false },
    { shiftId: "s2", answer: "can", onProject: false },
  ],
  ...extra,
});

const supplier = (id: string, name: string, extra: Partial<NetSupplier> = {}): NetSupplier => ({
  supplierConnectionId: id,
  orgId: `org-${id}`,
  name,
  visible: false,
  roleIds: ["r1"],
  ...extra,
});

function functions(answer: (name: string, body: Record<string, unknown>) => unknown) {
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
  return calls;
}

function openPanel(
  network: Network,
  places: Place[],
  { lead = false, crew = {} as Record<string, unknown>, openAsk = null as { sentAt: string | null } | null } = {},
) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    rpc: {
      ask_network: network,
      crew_for_client: (args: unknown) => crew[(args as { p_connection: string }).p_connection] ?? null,
      save_project_inquiry: { code: "ok", inquiryId: "inq1" },
    },
  });
  const onDone = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ToastProvider>
        <MemoryRouter>
          <AskPanel
            open
            projectId="p1"
            places={places}
            start={{ keys: places.map((p) => p.key) }}
            roles={[{ id: "r1", name: "Rigger" }, { id: "r2", name: "Stagehand" }]}
            lead={lead}
            openAsk={openAsk}
            onClose={() => undefined}
            onDone={onDone}
          />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
  return { ...fake, onDone, user: userEvent.setup() };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setSupabaseForTest(null);
  resetSessionForTest();
});

describe("the network as one list (J16 4.2)", () => {
  it("puts zzp'ers and suppliers in one list by name, and a zzp'er who also supplies crew once", () => {
    const list = parties({
      workers: [worker("c2", "Sven Rigging", { orgId: "org-x" }), worker("c1", "Anna de Wit")],
      suppliers: [supplier("x", "Sven Rigging", { orgId: "org-x" }), supplier("y", "Crew Oost")],
    });
    expect(list.map((p) => p.name)).toEqual(["Anna de Wit", "Crew Oost", "Sven Rigging"]);
    const sven = list.find((p) => p.name === "Sven Rigging")!;
    expect(sven.worker?.connectionId).toBe("c2");
    expect(sven.supplier?.supplierConnectionId).toBe("x");
  });

  it("asks a zzp'er at first for what he can and what we do not know, not when he is busy, held or on it", () => {
    const w = worker("c1", "Anna", {
      shifts: [
        { shiftId: "s1", answer: "can", onProject: false },
        { shiftId: "s2", answer: "unknown", onProject: false },
        { shiftId: "s3", answer: "busy", onProject: false },
        { shiftId: "s4", answer: "held", onProject: false },
        { shiftId: "s5", answer: "can", onProject: true },
      ],
    });
    expect(defaultOff(w, ["s1", "s2", "s3", "s4", "s5"])).toEqual(["s3", "s4", "s5"]);
  });

  it("stops a crew number over the places of the line, and never more than 100", () => {
    const big = place("s1", "r1", "2099-06-11", 150);
    const form = { ...emptyForm([big], now), suppliers: { x: { lines: { [big.key]: { count: 120, preferred: [] } } } } };
    expect(checkAsk(form, [big], new Map(), now).map((e) => e.key)).toContain("lineMax");
    form.suppliers.x.lines[big.key]!.count = 100;
    expect(checkAsk(form, [big], new Map(), now)).toEqual([]);
  });

  it("puts every zzp'er and every supplier in one payload, with the shifts that are off as skips", () => {
    const p1 = place("s1");
    const p2 = place("s2", "r1", "2099-06-12");
    const form = {
      ...emptyForm([p1, p2], now),
      workers: { c1: { off: ["s2"] }, c2: { off: [] } },
      suppliers: { x: { lines: { [p1.key]: { count: 1, preferred: ["m1", "m2"] } } } },
    };
    const payload = askPayload(form, [p1, p2]);
    expect(payload.items).toHaveLength(2);
    expect(payload.people).toEqual([{ connectionId: "c1", skip: [1] }, { connectionId: "c2", skip: [] }]);
    // A preference counts in the number.
    expect(payload.suppliers).toEqual([{ supplierConnectionId: "x", lines: [{ index: 0, count: 1, preferred: ["m1"] }] }]);
  });
});

describe("the panel (J16 4)", () => {
  it("sends one inquiry to the chosen zzp'er and supplier together", async () => {
    const calls = functions(() => ({ ok: true, data: { inquiryId: "inq1", sent: 1, crewRequests: 1, mailed: 2 } }));
    const p1 = place("s1");
    const { user, calls: rpcs, onDone } = openPanel(
      { workers: [worker("c1", "Anna de Wit")], suppliers: [supplier("x", "Crew Oost")] },
      [p1],
      { crew: { x: { visible: false, lines: [{ shiftId: "s1", roleId: "r1", available: 3 }], people: [] } } },
    );
    await user.click(await screen.findByRole("checkbox", { name: /Anna de Wit/ }));
    await user.click(screen.getByRole("checkbox", { name: /Crew Oost/ }));
    const crew = screen.getByText("Crew Oost").closest("li")!;
    await user.click(within(crew).getByRole("button", { expanded: false }));
    const count = await within(crew).findByRole("textbox");
    await user.clear(count);
    await user.type(count, "2");
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const save = rpcs.find((c) => c.name === "save_project_inquiry")!.args as Record<string, unknown>;
    expect(save.p_people).toEqual([{ connectionId: "c1", skip: [] }]);
    expect(save.p_suppliers).toEqual([{ supplierConnectionId: "x", lines: [{ index: 0, count: 2, preferred: [] }] }]);
    expect(calls.filter((c) => c.name === "send-ask")).toEqual([{ name: "send-ask", body: { inquiryId: "inq1" } }]);
  });

  it("with an open inquiry: says it goes into that one, without its own message and day, and that it was added", async () => {
    const calls = functions(() => ({ ok: true, data: { inquiryId: "open1", merged: true, sent: 0, changed: 1, crewRequests: 0, mailed: 1 } }));
    const { user, onDone } = openPanel({ workers: [worker("c1", "Anna de Wit")], suppliers: [] }, [place("s1")], {
      openAsk: { sentAt: "2026-12-28T09:06:25+01:00" },
    });
    expect(screen.getByText(/Dit komt bij de uitvraag van 28-12-2026/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Ik koppel terug voor/)).toBeNull();
    await user.click(await screen.findByRole("checkbox", { name: /Anna de Wit/ }));
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls.filter((c) => c.name === "send-ask")).toHaveLength(1);
    expect(await screen.findByText(/De uitvraag is aangevuld/)).toBeInTheDocument();
  });

  it("fills in one number for all crew places, or for one shift, at most what is open per place", async () => {
    const calls = functions(() => ({ ok: true, data: { inquiryId: "inq1", sent: 0, crewRequests: 1, mailed: 1 } }));
    const build = (shiftId: string, day: string, open: number) => place(shiftId, "r1", day, open);
    const afbouw = { ...place("s3", "r1", "2099-06-13", 3), shiftLabel: "Afbouw 18:00 tot 23:00", whenLabel: "2099-06-13 · Afbouw" };
    const places = [build("s1", "2099-06-11", 2), build("s2", "2099-06-12", 1), afbouw];
    const { user, calls: rpcs, onDone } = openPanel({ workers: [], suppliers: [supplier("x", "Crew Oost")] }, places, {
      crew: { x: { visible: false, lines: [], people: [] } },
    });
    await user.click(await screen.findByRole("checkbox", { name: /Crew Oost/ }));
    const crew = screen.getByText("Crew Oost").closest("li")!;
    await user.click(within(crew).getByRole("button", { expanded: false }));
    const bulk = await within(crew).findByText("Voor welke plekken");
    const box = bulk.closest("[data-crew-bulk]") as HTMLElement;
    const many = within(box).getByLabelText("Hoeveel per plek");
    await user.clear(many);
    await user.type(many, "2");
    await user.click(within(box).getByRole("button", { name: "Invullen" }));
    await pickOption(user, within(box).getByRole("combobox"), "Rigger, Afbouw 18:00 tot 23:00 (1)");
    await user.clear(many);
    await user.type(many, "3");
    await user.click(within(box).getByRole("button", { name: "Invullen" }));
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const save = rpcs.find((c) => c.name === "save_project_inquiry")!.args as Record<string, unknown>;
    expect(save.p_suppliers).toEqual([
      {
        supplierConnectionId: "x",
        lines: [
          { index: 0, count: 2, preferred: [] },
          { index: 1, count: 1, preferred: [] },
          { index: 2, count: 3, preferred: [] },
        ],
      },
    ]);
    expect(calls.filter((c) => c.name === "send-ask")).toHaveLength(1);
  });

  it("shows the names of a crew only when the supplier made them visible", async () => {
    const p1 = place("s1");
    const { user } = openPanel(
      { workers: [], suppliers: [supplier("x", "Crew Oost", { visible: true }), supplier("y", "Crew West")] },
      [p1],
      {
        crew: {
          x: { visible: true, lines: [{ shiftId: "s1", roleId: "r1", available: 1 }], people: [{ crewMemberId: "m1", name: "Kees", shifts: [{ shiftId: "s1", roleId: "r1", answer: "can" }] }] },
          y: { visible: false, lines: [{ shiftId: "s1", roleId: "r1", available: 4 }], people: [] },
        },
      },
    );
    for (const name of ["Crew Oost", "Crew West"]) {
      await user.click(await screen.findByRole("checkbox", { name: new RegExp(name) }));
      const line = screen.getByText(name).closest("li")!;
      await user.click(within(line).getByRole("button", { expanded: false }));
    }
    expect(await screen.findByText("Kees")).toBeInTheDocument();
    const west = screen.getByText("Crew West").closest("li")!;
    await waitFor(() => expect(within(west).queryByText("Kees")).not.toBeInTheDocument());
  });

  it("finds one person among 100 by search, and keeps who you chose", async () => {
    const workers = Array.from({ length: 100 }, (_, i) => worker(`c${i}`, `Persoon ${String(i).padStart(3, "0")}`));
    const { user } = openPanel({ workers, suppliers: [] }, [place("s1")]);
    await user.click(await screen.findByRole("checkbox", { name: /Persoon 000/ }));
    await user.type(screen.getByRole("textbox", { name: /Zoek/ }), "Persoon 042");
    expect(screen.getAllByRole("checkbox", { name: /Persoon/ })).toHaveLength(1);
    await user.clear(screen.getByRole("textbox", { name: /Zoek/ }));
    expect(screen.getByRole("checkbox", { name: /Persoon 000/ })).toBeChecked();
  });

  it("leaves out who cannot on all shifts", async () => {
    const { user } = openPanel(
      {
        workers: [
          worker("c1", "Anna"),
          worker("c2", "Bram", { shifts: [{ shiftId: "s1", answer: "busy", onProject: false }, { shiftId: "s2", answer: "can", onProject: false }] }),
        ],
        suppliers: [],
      },
      [place("s1"), place("s2", "r1", "2099-06-12")],
    );
    await screen.findByRole("checkbox", { name: /Bram/ });
    await user.click(screen.getByRole("checkbox", { name: /alle shifts|alle gekozen shifts/i }));
    expect(screen.queryByRole("checkbox", { name: /Bram/ })).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Anna/ })).toBeInTheDocument();
  });
});

describe("Herinneren (J16 5)", () => {
  it("reminds one recipient, or one supplier", async () => {
    const calls = functions(() => ({ ok: true, data: { reminded: 1, mailed: 1 } }));
    fakeSupabase({ user: { id: "u1", email: "petra@podium.nl" } });
    await remindAsk("inq1", { recipientId: "rc1" });
    await remindAsk("inq1", { requestId: "cr1" });
    expect(calls.map((c) => c.body)).toEqual([
      { inquiryId: "inq1", recipientId: "rc1" },
      { inquiryId: "inq1", requestId: "cr1" },
    ]);
  });
});
