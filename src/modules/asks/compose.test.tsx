// Mensen of plekken vragen (J16, O.49b): what goes to whom, and the page with a pretend Supabase and pretend functions.
// Who may see and do what is checked in the database (N769 to N773, N857 to N859).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import type { PageBar } from "~/core/layout";
import { ToastProvider } from "~/core/ui/useToast";
import { fetchNetwork, type NetSupplier, type NetWorker, type Network, parties, type Place, type ProjectAsk } from "~/modules/asks/asks";
import { askedOf, askPayload, checkAsk, emptyForm, feedbackDay, formFromAsk, liveForm, pick, preferredFor } from "~/modules/asks/compose";
import { AskCompose } from "~/modules/asks/components/AskCompose";
import { fakeSupabase } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const now = new Date("2099-03-01T10:00:00Z");
type Full = Place & { asked: number; yes: number };
const place = (shiftId: string, roleId = "r1", day = "2099-06-11", open = 2, shiftName = "Opbouw", asked = 0): Full => ({
  key: `${shiftId}|${roleId}`,
  shiftId,
  roleId,
  day,
  startsAt: `${day}T08:00:00Z`,
  endsAt: `${day}T16:00:00Z`,
  shiftName,
  roleName: roleId === "r1" ? "Rigger" : "Stagehand",
  shiftLabel: `${shiftName} 08:00 tot 17:00`,
  whenLabel: `${day} · ${shiftName}`,
  open,
  asked,
  yes: 0,
});
const p1 = place("s1");
const p2 = place("s2", "r1", "2099-06-12", 1);
const p3 = place("s2", "r2", "2099-06-12", 3);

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
const running = (extra: Partial<ProjectAsk> = {}): ProjectAsk => ({
  id: "open1", state: "sent", message: "Neem je helm mee", feedbackBy: "2099-06-01", sentAt: "2099-02-01T10:00:00Z", updatedAt: "2099-02-01T10:00:00Z",
  createdBy: "Petra", mine: true, canAct: true, places: 2, provisional: 0, lapsing: 0, people: 1, answered: 1,
  items: [{ id: "i0", index: 0, shiftId: "s1", roleId: "r1", day: "2099-06-11", slotCount: 2 }],
  recipients: [{
    recipientId: "rc1", connectionId: "c1", name: "Anna de Wit", businessName: null, agreement: false, placedShift: null, remindedAt: null, skip: [],
    state: "answered", yes: 1, lapsesOn: null, remindable: false, jobs: [], yesLines: [0],
    answers: [{ index: 0, answer: "yes", startsAt: null, endsAt: null, state: "open", decision: null, terms: null }],
  }],
  suppliers: [],
  ...extra,
});
const none = askedOf(null);
const pickIn = (net: Network, name: string, places: Place[], asked = none, focus: string[] | null = null) => {
  const list = parties(net);
  return liveForm(pick(list.find((p) => p.name === name)!, places, asked, focus, emptyForm()), list, places, asked);
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setSupabaseForTest(null);
  resetSessionForTest();
});

describe("what goes to whom", () => {
  it("asks a zzp'er only for his roles, for the shifts he can, and at an open place only for that one", () => {
    const busy = [{ shiftId: "s1", answer: "busy" as const, onProject: false }, { shiftId: "s2", answer: "unknown" as const, onProject: false }];
    const net = { workers: [worker("c1", "Anna"), worker("c2", "Bram", { shifts: busy }), worker("c3", "Cor", { roleIds: [] })], suppliers: [] };
    expect(pickIn(net, "Anna", [p1, p2, p3]).workers.c1).toEqual([p1.key, p2.key]);
    expect(pickIn(net, "Bram", [p1, p2, p3]).workers.c2).toEqual([p2.key]);
    // Busy on all there is: you ticked him yourself.
    expect(pickIn(net, "Bram", [p1]).workers.c2).toEqual([p1.key]);
    expect(pickIn(net, "Cor", [p1, p2, p3]).workers.c3).toHaveLength(3);
    expect(pickIn(net, "Anna", [p1, p2, p3], none, [p2.key]).workers.c1).toEqual([p2.key]);
  });

  it("gives who was asked already only what is new, and nothing to who stands on the project", () => {
    const net = { workers: [worker("c1", "Anna de Wit"), worker("c2", "Bram", { booked: true })], suppliers: [] };
    const live = pickIn(net, "Anna de Wit", [p1, p2], askedOf(running()));
    expect(live.workers.c1).toEqual([p2.key]);
    expect(pickIn(net, "Bram", [p1, p2]).workers).toEqual({});
  });

  it("puts everyone in one payload: the places not asked are skips, a wish counts in the number", () => {
    const list = parties({ workers: [worker("c1", "Anna"), worker("c2", "Bram")], suppliers: [supplier("x", "Crew Oost", { visible: true })] });
    const live = liveForm(
      {
        ...emptyForm(),
        workers: { c1: [p1.key], c2: [p1.key, p2.key], gone: [p1.key] },
        crews: { x: { counts: { [p1.key]: 9, [p2.key]: 0 }, preferred: [{ id: "m1", keys: [p1.key] }, { id: "m2", keys: [p2.key] }] } },
      },
      list,
      [p1, p2, p3],
      none,
    );
    const { items, people, suppliers } = askPayload(live, [p1, p2, p3]);
    expect(items.map((i) => i.shiftId)).toEqual(["s1", "s2"]);
    expect(people).toEqual([{ connectionId: "c1", skip: [1] }, { connectionId: "c2", skip: [] }]);
    // Never more than are open, and the name for a shift you ask nobody for does not go.
    expect(suppliers).toEqual([{ supplierConnectionId: "x", askNames: false, lines: [{ index: 0, count: 2, preferred: ["m1"] }] }]);
    expect(preferredFor(live.crews.x!).over).toEqual(["m2"]);
  });

  it("opens a concept as it was left", () => {
    const draft = running({
      state: "draft",
      items: [
        { id: "a", index: 0, shiftId: "s1", roleId: "r1", day: "2099-06-11", slotCount: 2 },
        { id: "b", index: 1, shiftId: "s2", roleId: "r1", day: "2099-06-12", slotCount: 1 },
      ],
      recipients: [{ ...running().recipients[0]!, skip: [0], answers: [] }],
      suppliers: [{ supplierConnectionId: "x", name: "Crew Oost", lines: [{ index: 0, count: 2, preferred: ["m1"] }] }],
    });
    expect(formFromAsk(draft)).toEqual({
      workers: { c1: [p2.key] },
      crews: { x: { counts: { [p1.key]: 2 }, preferred: [{ id: "m1", keys: [p1.key] }], askNames: false } },
      message: "Neem je helm mee",
      feedbackBy: "2099-06-01",
    });
  });

  it("stops on the day, the message and more than 500 places", () => {
    expect(feedbackDay(emptyForm(), null, [p1], now)).toBe("2099-03-04");
    expect(feedbackDay(emptyForm(), running(), [p1], now)).toBe("2099-06-01");
    expect(checkAsk("", "2099-06-11", [p1], now)).toEqual({});
    expect(checkAsk("", "2099-06-12", [p1], now)).toEqual({ late: "2099-06-11" });
    expect(checkAsk("x".repeat(2001), "2099-02-28", [place("s1", "r1", "2099-06-11", 501)], now)).toEqual({ message: true, feedbackBy: true, tooMany: 501 });
  });

  it("reads the network of a long project in parts of 200 shifts", async () => {
    const { calls } = fakeSupabase({
      user: { id: "u1", email: "petra@podium.nl" },
      rpc: { ask_network: (args: unknown) => ({ workers: [worker("c1", "Anna", { shifts: (args as { p_shifts: string[] }).p_shifts.map((shiftId) => ({ shiftId, answer: "can", onProject: false })) })], suppliers: [] }) },
    });
    const net = await fetchNetwork("p1", Array.from({ length: 201 }, (_, i) => `s${i}`));
    expect(calls.filter((c) => c.name === "ask_network")).toHaveLength(2);
    expect(net!.workers[0]!.shifts).toHaveLength(201);
  });
});

function open(network: Network, places: Full[], options: { crew?: unknown; running?: ProjectAsk; focus?: string[]; onCancel?: () => void; save?: unknown; startWith?: string } = {}) {
  const posts: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
    posts.push({ name: url.split("/").pop()!, body: JSON.parse(String(init.body)) as Record<string, unknown> });
    return new Response(JSON.stringify({ ok: true, data: { inquiryId: "inq1", merged: Boolean(options.running), sent: 1, changed: 1, crewRequests: 0, mailed: 1 } }));
  }));
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    rpc: { ask_network: network, crew_for_client: options.crew ?? null, save_project_inquiry: options.save ?? { code: "ok", inquiryId: "inq1" } },
  });
  const onDone = vi.fn(async () => undefined);
  const onStale = vi.fn(async () => undefined);
  const bar: { now: PageBar | null } = { now: null };
  // Always the same function, as the page gives it.
  const setBar = (b: PageBar | null) => void (bar.now = b);
  function Page() {
    return (
      <AskCompose projectId="p1" places={places} roles={[{ id: "r1", name: "Rigger" }, { id: "r2", name: "Stagehand" }]} running={options.running ?? null}
        draft={null} focus={options.focus ?? []} startWith={options.startWith ?? null} setBar={setBar} onCancel={options.onCancel} onDone={onDone} onStale={onStale} />
    );
  }
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ToastProvider><MemoryRouter><Page /></MemoryRouter></ToastProvider>
    </QueryClientProvider>,
  );
  const send = () => act(async () => bar.now!.primary.onClick!());
  const save = () => fake.calls.find((c) => c.name === "save_project_inquiry")!.args as Record<string, unknown>;
  return { ...fake, posts, bar, onDone, onStale, send, save, user: userEvent.setup() };
}
const row = (name: string) => screen.getByText(name).closest("li") as HTMLElement;

describe("the page", () => {
  it("sends one inquiry to a zzp'er and someone with people; the bar says who and what", async () => {
    const { user, bar, send, save, posts, onDone } = open({ workers: [worker("c1", "Anna de Wit")], suppliers: [supplier("x", "Crew Oost")] }, [p1, p2]);
    await screen.findByText("Anna de Wit");
    expect(bar.now).toMatchObject({ summary: { strong: "Niemand gekozen" }, primary: { label: "Versturen", disabled: true } });
    expect(within(row("Anna de Wit")).getByText("Vrij op 2 van 2")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "Kies Anna de Wit" }));
    await user.click(screen.getByRole("checkbox", { name: "Kies Crew Oost" }));
    await user.click(within(row("Anna de Wit")).getAllByRole("checkbox", { name: /Anna de Wit vragen voor/ })[1]!);
    const count = within(row("Crew Oost")).getAllByRole("textbox", { name: /Aantal mensen voor/ })[1]!;
    await user.clear(count);
    await user.type(count, "0");
    expect(bar.now).toMatchObject({ summary: { strong: "Anna de Wit en Crew Oost", muted: "1 shift en 1 mens" }, primary: { label: "Versturen naar 2", disabled: false } });
    await send();
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(save().p_people).toEqual([{ connectionId: "c1", skip: [] }]);
    expect(save().p_suppliers).toEqual([{ supplierConnectionId: "x", askNames: false, lines: [{ index: 0, count: 1, preferred: [] }] }]);
    expect(posts).toEqual([{ name: "send-ask", body: { inquiryId: "inq1" } }]);
  });

  it("Inhuren from the network: that person is chosen when the page opens, the others not (O.53a)", async () => {
    open({ workers: [worker("c1", "Anna de Wit"), worker("c2", "Tom Smit")], suppliers: [supplier("x", "Crew Oost")] }, [p1, p2], { startWith: "c2" });
    await screen.findByText("Tom Smit");
    expect(screen.getByRole("checkbox", { name: "Kies Tom Smit" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Kies Anna de Wit" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Kies Crew Oost" })).not.toBeChecked();
  });

  it("fills one number for all shifts or one kind, at most what is open, and unticks who is asked for nobody", async () => {
    const { user, bar } = open({ workers: [], suppliers: [supplier("x", "Crew Oost")] }, [p1, p2, place("s3", "r1", "2099-06-13", 3, "Afbouw")]);
    await user.click(await screen.findByRole("checkbox", { name: "Kies Crew Oost" }));
    const crew = row("Crew Oost");
    const many = within(crew).getByRole("textbox", { name: "Hoeveel per shift" });
    await user.clear(many);
    await user.type(many, "2");
    await user.click(within(crew).getByRole("button", { name: "Invullen" }));
    expect(within(crew).getByText("5 mensen")).toBeInTheDocument();
    await pickOption(user, within(crew).getByRole("combobox", { name: "In een keer" }), "Afbouw");
    await user.clear(many);
    await user.type(many, "3");
    await user.click(within(crew).getByRole("button", { name: "Invullen" }));
    expect(within(crew).getByText("6 mensen")).toBeInTheDocument();
    await pickOption(user, within(crew).getByRole("combobox", { name: "In een keer" }), "Alle shifts");
    await user.clear(many);
    await user.type(many, "0");
    await user.click(within(crew).getByRole("button", { name: "Invullen" }));
    expect(screen.getByRole("checkbox", { name: "Kies Crew Oost" })).not.toBeChecked();
    expect(bar.now!.primary.disabled).toBe(true);
  });

  it("searches names only in a crew that is visible for you, and sends them as a wish", async () => {
    const crew = { visible: true, lines: [], people: [{ crewMemberId: "m1", name: "Kees Bos", shifts: [{ shiftId: "s1", roleId: "r1", answer: "can" }] }] };
    const { user, send, save } = open({ workers: [], suppliers: [supplier("x", "Crew Oost", { visible: true }), supplier("y", "Crew West")] }, [p1], { crew });
    await user.click(await screen.findByRole("checkbox", { name: "Kies Crew Oost" }));
    await user.click(screen.getByRole("checkbox", { name: "Kies Crew West" }));
    await user.type(await within(row("Crew Oost")).findByRole("combobox", { name: "Namen die je graag ziet" }), "bos{Enter}");
    // Crew West shares no names: the field says so, and you can ask for them with this inquiry (0133).
    expect(within(row("Crew West")).queryByRole("checkbox", { name: "Vraag Crew West om de namen te delen" })).toBeNull();
    await user.click(within(row("Crew West")).getByRole("combobox", { name: "Namen die je graag ziet" }));
    expect(within(row("Crew West")).getAllByText("Crew West deelt nog geen namen met je.").length).toBeGreaterThan(0);
    await user.click(within(row("Crew West")).getByRole("checkbox", { name: "Vraag Crew West om de namen te delen" }));
    await send();
    const sent = save().p_suppliers as Array<{ supplierConnectionId: string; askNames: boolean; lines: unknown }>;
    expect(sent.find((s) => s.supplierConnectionId === "x")).toMatchObject({ askNames: false, lines: [{ index: 0, count: 1, preferred: ["m1"] }] });
    expect(sent.find((s) => s.supplierConnectionId === "y")).toMatchObject({ askNames: true, lines: [{ index: 0, count: 1, preferred: [] }] });
  });

  it("asked without an answer says it once, and the ? explains the words", async () => {
    const base = running();
    const quiet = running({ recipients: [{ ...base.recipients[0]!, state: "asked", yes: 0, yesLines: [], answers: [] }] });
    open({ workers: [worker("c1", "Anna de Wit")], suppliers: [] }, [p1, p2], { running: quiet });
    const anna = within((await screen.findByText("Anna de Wit")).closest("li") as HTMLElement);
    const shifts = within(anna.getByRole("list"));
    expect(shifts.getByText("Gevraagd, nog geen antwoord")).toBeInTheDocument();
    expect(shifts.queryByText(/Al gevraagd ·/)).toBeNull();
    expect(anna.getByRole("button", { name: /Uitleg/ })).toBeInTheDocument();
  });

  it("with a running inquiry: al gevraagd with his answer, only the new shift goes, and a changed message goes first", async () => {
    const { user, send, save, posts } = open({ workers: [worker("c1", "Anna de Wit")], suppliers: [] }, [p1, p2], { running: running() });
    const anna = within((await screen.findByText("Anna de Wit")).closest("li") as HTMLElement);
    expect(anna.getByText("al gevraagd")).toBeInTheDocument();
    expect(anna.getByText(/Al gevraagd ·/)).toHaveTextContent("Al gevraagd · Kan");
    expect(anna.getAllByRole("checkbox", { name: /vragen voor/ })).toHaveLength(1);
    await user.click(anna.getByRole("checkbox", { name: "Kies Anna de Wit" }));
    await user.type(screen.getByRole("textbox", { name: "Bericht bij deze vraag" }), "!");
    await send();
    expect((save().p_items as unknown[])).toEqual([{ shiftId: "s2", roleId: "r1", slotCount: 1 }]);
    expect(posts.map((p) => p.name)).toEqual(["update-ask-message", "send-ask"]);
    expect(posts[0]!.body).toEqual({ inquiryId: "open1", message: "Neem je helm mee!", feedbackBy: "2099-06-01" });
    expect(await screen.findByText(/De uitvraag is aangevuld/)).toBeInTheDocument();
  });

  it("at an open place shows only who does that role, until Iedereen tonen", async () => {
    const { user } = open({ workers: [worker("c1", "Anna"), worker("c2", "Bram", { roleIds: ["r2"] })], suppliers: [] }, [p1, p2, p3], { focus: [p3.key] });
    expect(await screen.findByText("Bram")).toBeInTheDocument();
    expect(screen.queryByText("Anna")).toBeNull();
    expect(document.querySelectorAll("[data-hit]")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Iedereen tonen" }));
    expect(screen.getByText("Anna")).toBeInTheDocument();
  });

  it("finds one person among 100, keeps who you chose, and chooses everyone in the list", async () => {
    const workers = Array.from({ length: 100 }, (_, i) => worker(`c${i}`, `Persoon ${String(i).padStart(3, "0")}`));
    const { user, bar } = open({ workers, suppliers: [] }, [p1]);
    await user.click(await screen.findByRole("checkbox", { name: "Kies Persoon 000" }));
    const search = screen.getByRole("searchbox", { name: "Zoek in je netwerk" });
    await user.type(search, "Persoon 04");
    expect(screen.getAllByRole("checkbox", { name: /Kies Persoon/ })).toHaveLength(10);
    await user.click(screen.getByRole("button", { name: "Kies iedereen in deze lijst" }));
    expect(bar.now!.primary.label).toBe("Versturen naar 11");
    expect(bar.now!.summary!.strong).toBe("Persoon 000, Persoon 040 en 9 anderen");
  });

  it("a price stands there from the agreement alone, and without one that he gives his terms", async () => {
    open({ workers: [worker("c1", "Anna", { agreements: [{ roleId: "r1", rateCents: 4800, rateUnit: "hour" }] }), worker("c2", "Bram"), worker("c3", "Cor", { agreements: [{ roleId: "r1", rateCents: null, rateUnit: null }] })], suppliers: [] }, [p1]);
    await screen.findByText("Anna");
    expect(row("Anna").textContent).toMatch(/Rigger · vaste afspraak · €\s48,00 per uur/);
    expect(row("Bram").textContent).toContain("geen afspraak, geeft voorwaarden bij het antwoord");
    expect(row("Cor").textContent).toMatch(/vaste afspraak/);
    expect(row("Cor").textContent).not.toMatch(/€/);
  });

  it("a place filled meanwhile: says so, reads the places again and sends nothing", async () => {
    const { user, send, posts, onStale, onDone } = open({ workers: [worker("c1", "Anna")], suppliers: [] }, [p1], { save: { code: "invalid_input", field: "items" } });
    await user.click(await screen.findByRole("checkbox", { name: "Kies Anna" }));
    await send();
    expect(await screen.findByText(/Een van de plekken is intussen gevraagd of bezet/)).toBeInTheDocument();
    expect(onStale).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(posts).toEqual([]);
  });
});
