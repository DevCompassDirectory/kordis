// A sent inquiry stays workable (U.9, J16 5): whom a place is asked from, the buttons under an inquiry, the menu per
// recipient, and the dialogs that call update-ask-recipient, remove-ask-recipient, update-ask-message and
// withdraw-crew-slot. With a pretend Supabase and pretend functions; who may is checked in the database (N785 to N796).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { ToastProvider } from "~/core/ui/useToast";
import { askedOf, type AskRecipient, type AskSupplier, type Place, type ProjectAsk } from "~/modules/asks/asks";
import { AddLinesDialog } from "~/modules/asks/components/AddLinesDialog";
import { AskSent } from "~/modules/asks/components/AskSent";
import { EditMessageDialog } from "~/modules/asks/components/EditMessageDialog";
import { EditRecipientDialog } from "~/modules/asks/components/EditRecipientDialog";
import { RemoveRecipientDialog } from "~/modules/asks/components/RemoveRecipientDialog";
import { SupplierCountDialog } from "~/modules/asks/components/SupplierCountDialog";
import { fakeSupabase } from "~/test/fakeSupabase";

const place = (shiftId: string, roleId = "r1", day = "2099-06-11", open = 2): Place => ({
  key: `${shiftId}|${roleId}`,
  shiftId,
  roleId,
  day,
  startsAt: `${day}T08:00:00Z`,
  roleName: "Podiumbouwer",
  shiftLabel: `Afbouw ${shiftId}`,
  whenLabel: `${day} · Afbouw ${shiftId}`,
  open,
});
const places = [place("s1"), place("s2", "r1", "2099-06-12")];
const placeOf = (shiftId: string, roleId: string) => places.find((p) => p.shiftId === shiftId && p.roleId === roleId);

const recipient = (id: string, name: string, extra: Partial<AskRecipient> = {}): AskRecipient => ({
  recipientId: id, connectionId: `c-${id}`, name, skip: [], state: "answered", yes: 1, lapsesOn: null, remindable: false,
  jobs: [], yesLines: [], ...extra,
});
const meers: AskSupplier = {
  supplierConnectionId: "sc1", name: "Meers", requestId: "cr1", state: "names", filled: 2, total: 3, unavailable: 1, remindable: true,
  counts: [{ shiftId: "s1", roleId: "r1", total: 3, filled: 1, unavailable: 1, openAssignments: ["a1", "a2"] }],
};
const ask = (extra: Partial<ProjectAsk> = {}): ProjectAsk => ({
  id: "inq1", state: "sent", message: "Verzamelen bij de poort", feedbackBy: "2099-03-04", sentAt: "2099-03-01T10:00:00Z",
  updatedAt: "2099-03-01T10:00:00Z", createdBy: "Petra", mine: true, canAct: true, places: 3,
  items: [
    { id: "it1", index: 0, shiftId: "s1", roleId: "r1", day: "2099-06-11", slotCount: 2 },
    { id: "it2", index: 1, shiftId: "s2", roleId: "r1", day: "2099-06-12", slotCount: 1 },
  ],
  provisional: 1, lapsing: 0,
  recipients: [recipient("rc1", "Pascal Meers"), recipient("rc2", "Sven Rigging", { skip: [1] }), recipient("rc3", "Lotte Licht", { state: "lapsed" })],
  suppliers: [meers], people: 3, answered: 2, ...extra,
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
const handlers = {
  onContinue: noop, onDiscard: noop, onClose: noop, onRemind: noop, onMore: noop, onEdit: noop, onRemove: noop, onCount: noop,
  onAddPeople: noop, onAddLines: noop, onEditMessage: noop,
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setSupabaseForTest(null);
  resetSessionForTest();
});

describe("whom a place is asked from (U.9)", () => {
  it("names who is asked for it and a supplier with a place on it, not who is not asked or lapsed, and what cannot be supplied", () => {
    expect(askedOf([ask()], "s1", "r1")).toEqual({
      names: ["Pascal Meers", "Sven Rigging", "Meers"],
      notSupplied: [{ supplier: "Meers", count: 1 }],
    });
    expect(askedOf([ask()], "s2", "r1").names).toEqual(["Pascal Meers"]);
    expect(askedOf([ask({ state: "closed" })], "s1", "r1").names).toEqual([]);
  });
});

describe("Wat er binnenkwam (U.9)", () => {
  it("under a sent inquiry: Mensen erbij vragen, Plekken erbij, Bericht en datum wijzigen and Sluiten", async () => {
    const onAddPeople = vi.fn();
    const user = show(<AskSent asks={[ask()]} openId="inq1" canEdit lead={false} {...handlers} onAddPeople={onAddPeople} />);
    const item = document.querySelector('[data-ask-item="inq1"]') as HTMLElement;
    for (const name of ["Mensen erbij vragen", "Plekken erbij", "Bericht en datum wijzigen", "Sluiten"]) {
      expect(within(item).getByRole("button", { name })).toBeInTheDocument();
    }
    await user.click(within(item).getByRole("button", { name: "Mensen erbij vragen" }));
    expect(onAddPeople).toHaveBeenCalled();
  });

  it("holds the inquiry every open place already, then there is no Plekken erbij", () => {
    show(<AskSent asks={[ask()]} openId="inq1" canEdit lead={false} {...handlers} hasNewPlaces={() => false} />);
    const item = document.querySelector('[data-ask-item="inq1"]') as HTMLElement;
    expect(within(item).queryByRole("button", { name: "Plekken erbij" })).toBeNull();
    expect(within(item).getByRole("button", { name: "Mensen erbij vragen" })).toBeInTheDocument();
  });

  it("Plekken erbij: without new places it says so with Sluiten; with one it asks you to choose before it sends", async () => {
    const onClose = vi.fn();
    const user = show(<AddLinesDialog ask={ask()} places={[place("s1"), place("s2", "r1", "2099-06-12")]} onClose={onClose} onDone={vi.fn()} />);
    expect(screen.getByText("Alle open plekken staan al in deze uitvraag.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Erbij zetten" })).toBeNull();
    // The button at the bottom, beside the cross of the window.
    const closes = screen.getAllByRole("button", { name: "Sluiten" });
    await user.click(closes[closes.length - 1]!);
    expect(onClose).toHaveBeenCalled();
    document.body.innerHTML = "";
    const again = show(<AddLinesDialog ask={ask()} places={[place("s3", "r1", "2099-06-13")]} onClose={vi.fn()} onDone={vi.fn()} />);
    await again.click(screen.getByRole("button", { name: "Erbij zetten" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Kies minstens een plek.");
  });

  it("a menu per zzp'er with Aanpassen and Verwijderen uit de uitvraag, per supplier with Aantal aanpassen", async () => {
    const onEdit = vi.fn();
    const onCount = vi.fn();
    const user = show(<AskSent asks={[ask()]} openId="inq1" canEdit lead={false} {...handlers} onEdit={onEdit} onCount={onCount} />);
    await user.click(screen.getByRole("button", { name: "Meer voor Sven Rigging" }));
    expect(screen.getByRole("menuitem", { name: "Verwijderen uit de uitvraag" })).toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Aanpassen" }));
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: "inq1" }), expect.objectContaining({ recipientId: "rc2" }));
    await user.click(screen.getByRole("button", { name: "Meer voor Meers" }));
    await user.click(screen.getByRole("menuitem", { name: "Aantal aanpassen" }));
    expect(onCount).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ requestId: "cr1" }));
  });

  it("a project lead sees no supplier, and no buttons on an inquiry he did not make", () => {
    show(<AskSent asks={[ask({ canAct: false })]} openId="inq1" canEdit lead {...handlers} />);
    expect(screen.queryByText("Meers")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mensen erbij vragen" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Meer voor/ })).not.toBeInTheDocument();
  });
});

describe("the dialogs (U.9)", () => {
  it("Aanpassen sends the lines that stay on; a line with his job has no box", async () => {
    const calls = functions(() => ({ ok: true, data: { changed: true, added: 1, removed: 0, mailed: 1 } }));
    const onDone = vi.fn();
    const sven = recipient("rc2", "Sven Rigging", { skip: [1], jobs: [0] });
    const user = show(<EditRecipientDialog ask={ask()} recipient={sven} placeOf={placeOf} onClose={noop} onDone={onDone} />);
    expect(document.querySelector('[data-edit-line="it1"] input')).toBeNull();
    expect(screen.getByText("Hier heeft hij een klus")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls).toEqual([{ name: "update-ask-recipient", body: { recipientId: "rc2", items: ["it1", "it2"] } }]);
  });

  it("Verwijderen asks first, then calls remove-ask-recipient", async () => {
    const calls = functions(() => ({ ok: true, data: { jobs: 0, mailed: 1 } }));
    const onDone = vi.fn();
    const user = show(<RemoveRecipientDialog who={{ recipient: recipient("rc1", "Pascal Meers") }} onClose={noop} onDone={onDone} />);
    expect(calls).toHaveLength(0);
    expect(screen.getByText(/zijn link werkt niet meer/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Verwijderen" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls).toEqual([{ name: "remove-ask-recipient", body: { recipientId: "rc1" } }]);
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
    expect(calls).toEqual([{ name: "update-ask-message", body: { inquiryId: "inq1", message: "Verzamelen bij hal 2", feedbackBy: "2099-03-04" } }]);
  });

  it("Aantal aanpassen lower closes open places without a name, never one with a name", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const onDone = vi.fn();
    const user = show(<SupplierCountDialog supplier={meers} placeOf={placeOf} onClose={noop} onDone={onDone} />);
    const box = screen.getByRole("textbox");
    await user.click(box);
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(box).toHaveValue("1");
    await user.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(calls).toEqual([
      { name: "withdraw-crew-slot", body: { assignmentId: "a1" } },
      { name: "withdraw-crew-slot", body: { assignmentId: "a2" } },
    ]);
  });
});
