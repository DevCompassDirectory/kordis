// Lopend in Uitvragen (O.49a, J16): the four tiles, the rows with what was said per shift, other terms with Akkoord and
// Niet akkoord, Vraag aanpassen and Uit de uitvraag halen. With a pretend Supabase and pretend functions; who may, and
// that nobody goes while he stands on a place, is checked in the database (N850 to N856).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { emptyTerms } from "~/core/patterns/fixtures.test-data";
import { ToastProvider } from "~/core/ui/useToast";
import { type AskAnswer, type AskRecipient, type AskSupplier, type Place, type ProjectAsk, runFigures, standOf } from "~/modules/asks/asks";
import { AdjustAskDialog } from "~/modules/asks/components/AdjustAskDialog";
import { AskAgainDialog } from "~/modules/asks/components/AskAgainDialog";
import { AskRunning } from "~/modules/asks/components/AskRunning";
import { EditMessageDialog } from "~/modules/asks/components/EditMessageDialog";
import { RemoveRecipientDialog } from "~/modules/asks/components/RemoveRecipientDialog";
import { fakeSupabase } from "~/test/fakeSupabase";

const place = (shiftId: string, day: string, extra: Partial<Place & { asked: number; yes: number }> = {}) => ({
  key: `${shiftId}|r1`,
  shiftId,
  roleId: "r1",
  day,
  startsAt: `${day}T07:00:00+00:00`,
  endsAt: `${day}T15:00:00+00:00`,
  shiftName: `Opbouw ${shiftId}`,
  roleName: "Podiumbouwer",
  shiftLabel: `Opbouw ${shiftId}`,
  whenLabel: `${day} · Opbouw ${shiftId}`,
  open: 2,
  asked: 1,
  yes: 1,
  ...extra,
});
const places = [place("s1", "2099-01-15"), place("s2", "2099-01-16")];
const placeOf = (shiftId: string, roleId: string) => places.find((p) => p.shiftId === shiftId && p.roleId === roleId);

const terms = { source: "own" as const, values: { ...emptyTerms, rateCents: 4000, rateUnit: "hour" as const }, note: null };
const answer = (index: number, extra: Partial<AskAnswer> = {}): AskAnswer => ({
  index,
  answer: "yes",
  startsAt: null,
  endsAt: null,
  state: "open",
  decision: null,
  terms: null,
  ...extra,
});
const recipient = (id: string, name: string, extra: Partial<AskRecipient> = {}): AskRecipient => ({
  recipientId: id,
  connectionId: `c-${id}`,
  name,
  businessName: null,
  agreement: false,
  answers: [],
  placedShift: null,
  remindedAt: null,
  skip: [],
  state: "asked",
  yes: 0,
  lapsesOn: null,
  remindable: true,
  jobs: [],
  yesLines: [],
  ...extra,
});
const sven = recipient("rc1", "Sven Rigging", { answers: [answer(0), answer(1)], lapsesOn: "2099-01-12", state: "answered", remindable: false });
const lotte = recipient("rc2", "Lotte Licht", {
  agreement: true,
  answers: [answer(0, { decision: "pending", terms }), answer(1, { answer: "no" })],
  state: "answered",
  remindable: false,
});
const bram = recipient("rc3", "Bram Heftruck");
const crew: AskSupplier = {
  supplierConnectionId: "sc1",
  name: "Dijkman Crew",
  requestId: "cr1",
  state: "names",
  filled: 2,
  total: 3,
  unavailable: 0,
  remindable: true,
  counts: [{ shiftId: "s1", roleId: "r1", total: 3, filled: 1, unavailable: 0, openAssignments: ["a1", "a2"] }],
  names: [{ shiftId: "s1", roleId: "r1", name: "Anna Bakker", chosen: false }],
  preferred: [
    { name: "Anna Bakker", sent: true },
    { name: "Tom Smit", sent: false },
  ],
};
const ask = (extra: Partial<ProjectAsk> = {}): ProjectAsk => ({
  id: "inq1",
  state: "sent",
  message: "Verzamelen bij de poort",
  feedbackBy: "2099-01-08",
  sentAt: "2099-01-04T10:00:00Z",
  updatedAt: "2099-01-04T10:00:00Z",
  createdBy: "Petra",
  mine: true,
  canAct: true,
  places: 4,
  items: [
    { id: "it1", index: 0, shiftId: "s1", roleId: "r1", day: "2099-01-15", slotCount: 2 },
    { id: "it2", index: 1, shiftId: "s2", roleId: "r1", day: "2099-01-16", slotCount: 2 },
  ],
  provisional: 1,
  lapsing: 0,
  recipients: [sven, lotte, bram],
  suppliers: [crew],
  people: 4,
  answered: 3,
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
  fakeSupabase({ user: { id: "u1", email: "petra@podium.nl" } });
  return calls;
}

function show(ui: ReactNode) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ToastProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

const noop = () => undefined;
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setSupabaseForTest(null);
  resetSessionForTest();
});

const project = { id: "p1", name: "Zomerfestival" };
type Props = Partial<Parameters<typeof AskRunning>[0]>;
const running = (props: Props = {}) => {
  const asks = props.asks ?? [ask()];
  return show(
    <AskRunning
      asks={asks}
      figures={runFigures(asks, places)}
      project={project}
      placeOf={placeOf}
      person={null}
      manager
      canEdit
      onAsk={noop}
      onChanged={async () => {}}
      {...props}
    />,
  );
};
const row = (id: string) => document.querySelector(`[data-ask-party="${id}"]`)!.closest("details") as HTMLElement;

describe("the figures", () => {
  it("counts who was asked, who can come, whose yes lapses first, and who waits on you", () => {
    const f = runFigures([ask()], places);
    expect([f.workers, f.crews, f.yes, f.people]).toEqual([3, 1, 2, 2]);
    expect(f.lapsing).toEqual([{ name: "Sven Rigging", date: "2099-01-12" }]);
    expect(f.terms.map((r) => r.name)).toEqual(["Lotte Licht"]);
    expect(f.unaskedCount).toBe(0);
  });

  it("someone on a place and a chosen name are no longer to choose; a place nobody is asked for counts", () => {
    const placed = { ...sven, placedShift: "s1", answers: [answer(0, { state: "assigned" }), answer(1)] };
    const f = runFigures(
      [ask({ recipients: [placed], suppliers: [{ ...crew, names: [{ ...crew.names![0]!, chosen: true }] }] })],
      [...places, place("s3", "2099-01-17", { open: 3, asked: 0, yes: 0 })],
    );
    expect(f.people).toBe(0);
    expect(f.yes).toBe(2);
    expect(f.unaskedCount).toBe(3);
  });

  it("the stand of a zzp'er", () => {
    expect([sven, lotte, bram].map(standOf)).toEqual(["yes", "terms", "none"]);
    expect(standOf(recipient("x", "X", { answers: [answer(0, { state: "lapsed", decision: "declined" })] }))).toBe("declined");
    expect(standOf(recipient("x", "X", { answers: [answer(0, { state: "lapsed" })] }))).toBe("lapsed");
    expect(standOf(recipient("x", "X", { answers: [answer(0, { answer: "no" })] }))).toBe("no");
  });
});

describe("Wie je vroeg", () => {
  it("a row per party with the pill, the first open; the answer per shift, with own times", () => {
    running({
      asks: [
        ask({
          recipients: [
            { ...sven, answers: [answer(0), answer(1, { startsAt: "2099-01-16T09:00:00+00:00", endsAt: "2099-01-16T15:00:00+00:00" })] },
            lotte,
            bram,
          ],
        }),
      ],
    });
    expect(row("rc1")).toHaveAttribute("open");
    expect(row("rc2")).not.toHaveAttribute("open");
    expect(row("rc1")).toHaveTextContent("Kan op 2 van 2");
    expect(row("rc1")).toHaveTextContent("Kan, 10:00 tot 16:00");
    expect(row("rc2")).toHaveTextContent("Andere voorwaarden");
    expect(row("rc3")).toHaveTextContent("Gevraagd, nog geen antwoord");
    expect(row("cr1")).toHaveTextContent("1 naam gestuurd");
    expect(row("cr1")).toHaveTextContent("Tom Smit (nog niet)");
  });

  it("a party with people you asked to share names says so, until its crew is visible (0133)", () => {
    running({ asks: [ask({ suppliers: [{ ...crew, namesAsked: true }] })] });
    expect(row("cr1")).toHaveTextContent("Je vroeg om de namen te delen.");
  });

  it("one word per shift: Kan, Kan niet, Vervallen when you let it go, Verlopen past its date", () => {
    const words = (answers: AskAnswer[]) => {
      document.body.innerHTML = "";
      running({ asks: [ask({ recipients: [recipient("rc9", "Ilse Verhoef", { answers, state: "answered" })], suppliers: [] })] });
      return row("rc9").textContent;
    };
    expect(words([answer(0), answer(1, { answer: "no" })])).toMatch(/Opbouw s1.*Kan(?! niet).*Opbouw s2.*Kan niet/);
    expect(words([answer(0, { state: "lapsed", decision: "declined" }), answer(1, { state: "lapsed" })])).toMatch(/s1.*Vervallen.*s2.*Verlopen/);
    expect(words([answer(1)])).toMatch(/s1.*Gevraagd, nog geen antwoord.*s2.*Kan/);
  });

  it("ingepland says voorlopig or vast, for a zzp'er and for the names of a supplier (0137)", () => {
    running({
      asks: [
        ask({
          recipients: [recipient("rc9", "Ilse Verhoef", { answers: [answer(0, { state: "assigned", place: "provisional" }), answer(1, { state: "assigned", place: "firm" })], state: "answered" })],
          suppliers: [
            { ...crew, counts: [{ shiftId: "s1", roleId: "r1", total: 2, filled: 2, placed: 2, firm: 1, unavailable: 0, openAssignments: [] },
                                { shiftId: "s2", roleId: "r1", total: 1, filled: 1, placed: 1, firm: 1, unavailable: 0, openAssignments: [] }] },
          ],
        }),
      ],
    });
    expect(row("rc9").textContent).toMatch(/s1.*Ingepland · voorlopig.*s2.*Ingepland · vast/);
    expect(row("cr1").textContent).toMatch(/s1.*2 gevraagd · 2 ingepland · voorlopig.*s2.*1 gevraagd · 1 ingepland · vast/);
    document.body.innerHTML = "";
    running({ asks: [ask({ recipients: [recipient("rc9", "Ilse Verhoef", { answers: [answer(0, { state: "assigned", place: null })], state: "answered" })], suppliers: [] })] });
    expect(row("rc9").textContent).toMatch(/Ingepland/);
    expect(row("rc9").textContent).not.toMatch(/voorlopig|vast/);
  });

  it("with two roles a shift is one block with a line per role; nobody asked says only what cannot be delivered", () => {
    const heftruck = place("s1", "2099-01-15", { roleId: "r2", roleName: "Heftruckchauffeur", key: "s1|r2" });
    running({
      placeOf: (shiftId, roleId) => (roleId === "r2" ? heftruck : placeOf(shiftId, roleId)),
      asks: [
        ask({
          recipients: [],
          suppliers: [
            { ...crew, counts: [{ shiftId: "s1", roleId: "r1", total: 1, filled: 1, placed: 1, firm: 0, unavailable: 0, openAssignments: [] },
                                { shiftId: "s1", roleId: "r2", total: 0, filled: 0, unavailable: 2, openAssignments: [] }] },
          ],
        }),
      ],
    });
    const shifts = row("cr1").querySelectorAll("[data-ask-shifts] > li");
    expect(shifts).toHaveLength(1);
    expect(shifts[0]!.textContent).toMatch(/do 15 jan · Opbouw s1.*08:00 tot 16:00.*Podiumbouwer.*1 gevraagd · 1 ingepland · voorlopig.*Heftruckchauffeur.*2 niet te leveren/);
    expect(shifts[0]!.textContent).not.toMatch(/0 gevraagd/);
  });

  it("Vraag aanpassen reads the newest data, also when it changes while the window is open", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const page = (asks: ProjectAsk[]) => (
      <QueryClientProvider client={client}>
        <ToastProvider>
          <MemoryRouter>
            <AskRunning asks={asks} figures={runFigures(asks, places)} project={project} placeOf={placeOf} person={null} manager canEdit onChanged={async () => {}} />
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    );
    const before = recipient("rc9", "Ilse Verhoef", { skip: [0], answers: [answer(1)], state: "answered" });
    const view = render(page([ask({ recipients: [before], suppliers: [] })]));
    await userEvent.setup().click(within(row("rc9")).getByRole("button", { name: "Vraag aanpassen" }));
    const dialog = () => screen.getByRole("dialog");
    expect(within(dialog()).getAllByRole("checkbox")[0]).not.toBeChecked();
    view.rerender(page([ask({ recipients: [{ ...before, skip: [] }], suppliers: [] })]));
    expect(within(dialog()).getAllByRole("checkbox")[0]).toBeChecked();
    expect(within(dialog()).getByText("Gevraagd, nog geen antwoord")).toBeInTheDocument();
  });

  it("the name in Wacht op jou opens that row, and ?persoon= does too", async () => {
    const user = running();
    await user.click(screen.getByRole("button", { name: "Lotte Licht" }));
    expect(row("rc2")).toHaveAttribute("open");
    document.body.innerHTML = "";
    running({ person: "rc3" });
    expect(row("rc3")).toHaveAttribute("open");
    expect(row("rc1")).not.toHaveAttribute("open");
  });

  it("Akkoord and Niet akkoord go through decide-ask-terms", async () => {
    const calls = functions(() => ({ ok: true, data: { count: 1 } }));
    const onChanged = vi.fn(async () => {});
    const user = running({ person: "rc2", onChanged });
    expect(row("rc2")).toHaveTextContent("40,00");
    await user.click(within(row("rc2")).getByRole("button", { name: "Akkoord" }));
    await waitFor(() => expect(onChanged).toHaveBeenCalledTimes(1));
    await user.click(within(row("rc2")).getByRole("button", { name: "Niet akkoord" }));
    await waitFor(() => expect(onChanged).toHaveBeenCalledTimes(2));
    expect(calls).toEqual([
      { name: "decide-ask-terms", body: { recipientId: "rc2", accept: true } },
      { name: "decide-ask-terms", body: { recipientId: "rc2", accept: false } },
    ]);
  });

  it("Herinneren only at who has not answered", async () => {
    const calls = functions(() => ({ ok: true, data: { reminded: 1, mailed: 1 } }));
    const user = running();
    expect(screen.getAllByRole("button", { name: "Herinneren", hidden: true })).toHaveLength(1);
    await user.click(within(row("rc3")).getByRole("button", { name: "Herinneren", hidden: true }));
    await waitFor(() => expect(calls).toEqual([{ name: "remind-inquiry", body: { inquiryId: "inq1", recipientId: "rc3" } }]));
  });

  it("Opnieuw vragen only where he said Kan niet or his yes went", () => {
    running();
    expect(within(row("rc2")).getByRole("button", { name: "Opnieuw vragen", hidden: true })).toBeTruthy();
    expect(within(row("rc1")).queryByRole("button", { name: "Opnieuw vragen", hidden: true })).toBeNull();
    expect(within(row("rc3")).queryByRole("button", { name: "Opnieuw vragen", hidden: true })).toBeNull();
  });

  it("a project lead sees no party with people and does not decide; a closed inquiry has no buttons", () => {
    running({ manager: false, person: "rc2" });
    expect(screen.queryByText("Dijkman Crew")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Akkoord" })).not.toBeInTheDocument();
    expect(row("rc2")).toHaveTextContent("Een eigenaar of planner beslist.");
    document.body.innerHTML = "";
    running({ asks: [ask({ state: "closed" })], onAsk: undefined });
    expect(screen.getByText(/^Gesloten op/)).toBeInTheDocument();
    for (const name of ["Vraag aanpassen", "Uit de uitvraag halen", "Akkoord", "Wijzigen"])
      expect(screen.queryByRole("button", { name, hidden: true })).toBeNull();
  });
});

describe("the dialogs", () => {
  it("Vraag aanpassen says what changes and what lapses, and sends the lines that stay on", async () => {
    const calls = functions(() => ({ ok: true, data: { changed: true, added: 0, removed: 1, mailed: 0 } }));
    const onDone = vi.fn();
    const user = show(<AdjustAskDialog who={{ ask: ask(), recipient: sven }} placeOf={placeOf} onClose={noop} onDone={onDone} />);
    const send = screen.getByRole("button", { name: "Versturen" });
    expect(send).toBeDisabled();
    expect(screen.getByText("Je hebt nog niets veranderd.")).toBeInTheDocument();
    await user.click(screen.getAllByRole("checkbox")[1]!);
    expect(screen.getByText("Sven krijgt een bericht met 1 shift eraf.")).toBeInTheDocument();
    expect(screen.getByText(/Die ja vervalt/)).toBeInTheDocument();
    await user.click(screen.getAllByRole("checkbox")[0]!);
    expect(send).toBeDisabled();
    await user.click(screen.getAllByRole("checkbox")[0]!);
    await user.click(send);
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls).toEqual([{ name: "update-ask-recipient", body: { recipientId: "rc1", items: ["it1"], again: [], feedbackBy: null } }]);
  });

  it("Vraag aanpassen also names a shift without an answer that goes off", async () => {
    const user = show(<AdjustAskDialog who={{ ask: ask(), recipient: bram }} placeOf={placeOf} onClose={noop} onDone={noop} />);
    await user.click(screen.getAllByRole("checkbox")[1]!);
    expect(screen.getByText(/Opbouw s2 gaat eraf\. Bram hoort dat\./)).toBeInTheDocument();
    expect(screen.queryByText(/Die ja vervalt/)).toBeNull();
  });

  it("a shift he stands on cannot go off", () => {
    show(<AdjustAskDialog who={{ ask: ask(), recipient: { ...sven, jobs: [0] } }} placeOf={placeOf} onClose={noop} onDone={noop} />);
    expect(screen.getAllByRole("checkbox")[0]).toBeDisabled();
    expect(screen.getAllByRole("checkbox")[1]).toBeEnabled();
  });

  it("with people: fewer closes places without a name, never one with a name", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const onDone = vi.fn();
    const user = show(<AdjustAskDialog who={{ supplier: crew }} placeOf={placeOf} onClose={noop} onDone={onDone} />);
    const less = within(screen.getByRole("group", { name: /Mensen op/ })).getAllByRole("button")[0]!;
    await user.click(less);
    await user.click(less);
    expect(less).toBeDisabled();
    expect(screen.getByText("Dijkman Crew krijgt een bericht met 2 plekken eraf.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls).toEqual([
      { name: "withdraw-crew-slot", body: { assignmentId: "a1" } },
      { name: "withdraw-crew-slot", body: { assignmentId: "a2" } },
    ]);
  });

  it("Uit de uitvraag halen says what lapses, then calls the function", async () => {
    const calls = functions(() => ({ ok: true, data: { jobs: 0, mailed: 1 } }));
    const onDone = vi.fn();
    const user = show(<RemoveRecipientDialog who={{ ask: ask(), recipient: sven }} project={project} onClose={noop} onDone={onDone} />);
    expect(screen.getByText(/De ja op 2 shifts vervalt/)).toBeInTheDocument();
    expect(calls).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Uit de uitvraag halen" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls).toEqual([{ name: "remove-ask-recipient", body: { recipientId: "rc1" } }]);
  });

  it("who stands on a place goes to Inplannen first, also when only the function knows it", async () => {
    show(<RemoveRecipientDialog who={{ ask: ask(), recipient: { ...sven, placedShift: "s1" } }} project={project} onClose={noop} onDone={noop} />);
    expect(screen.getByRole("link", { name: "Naar Inplannen" })).toHaveAttribute("href", "/projecten/p1/team?shift=s1");
    expect(screen.queryByRole("button", { name: "Uit de uitvraag halen" })).toBeNull();
    document.body.innerHTML = "";
    functions(() => ({ ok: false, error: { code: "conflict", reason: "placed" } }));
    const user = show(<RemoveRecipientDialog who={{ supplier: crew }} project={project} onClose={noop} onDone={noop} />);
    await user.click(screen.getByRole("button", { name: "Uit de uitvraag halen" }));
    expect(await screen.findByText(/Een naam van Dijkman Crew staat al ingepland/)).toBeInTheDocument();
  });

  it("Opnieuw vragen sends the shifts again, and asks a new date when the old one passed", async () => {
    const calls = functions(() => ({ ok: true, data: { changed: true, added: 0, removed: 0, again: 1, mailed: 1 } }));
    const onDone = vi.fn();
    const ilse = recipient("rc9", "Ilse Verhoef", { answers: [answer(0, { answer: "no" }), answer(1, { state: "lapsed", decision: "declined" })] });
    const user = show(<AskAgainDialog ask={ask({ feedbackBy: "2020-01-01" })} recipient={ilse} placeOf={placeOf} onClose={noop} onDone={onDone} />);
    expect(screen.getByText("Kan niet")).toBeTruthy();
    expect(screen.getByText("Vervallen")).toBeTruthy();
    const send = screen.getByRole("button", { name: "Opnieuw vragen" });
    expect(send.hasAttribute("disabled")).toBe(true);
    await user.click(screen.getByRole("checkbox", { name: /Ilse opnieuw vragen voor .*Opbouw s2/ }));
    await user.type(screen.getByLabelText("Graag antwoord voor"), "2099-01-10");
    await user.click(send);
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls).toEqual([
      { name: "update-ask-recipient", body: { recipientId: "rc9", items: ["it1", "it2"], again: ["it1"], feedbackBy: "2099-01-10" } },
    ]);
  });

  it("Bericht en datum wijzigen sends the new message and day", async () => {
    const calls = functions(() => ({ ok: true, data: { changed: true } }));
    const onDone = vi.fn();
    const user = show(<EditMessageDialog ask={ask()} onClose={noop} onDone={onDone} />);
    const box = screen.getByRole("textbox");
    await user.clear(box);
    await user.type(box, "Verzamelen bij hal 2");
    await user.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls).toEqual([{ name: "update-ask-message", body: { inquiryId: "inq1", message: "Verzamelen bij hal 2", feedbackBy: "2099-01-08" } }]);
  });
});
