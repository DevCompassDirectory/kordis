// The primitives of step 0.1: the keyboard, the focus and the states (BOUWPLAN 0.1).
import type { UseQueryResult } from "@tanstack/react-query";
import { act, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { hasFocusRing, renderUi } from "~/test/render";
import { Async } from "./Async";
import { ConfirmDialog } from "./ConfirmDialog";
import { Dropdown } from "./Dropdown";
import { EmptyState } from "./EmptyState";
import { Modal } from "./Modal";
import { Switch } from "./Switch";
import { tabPanelProps, Tabs } from "./Tabs";
import { ToastProvider, toastDuration, useToast } from "./useToast";

function query<T>(state: Partial<UseQueryResult<T>>): UseQueryResult<T> {
  return {
    isPending: false,
    isError: false,
    data: undefined,
    refetch: vi.fn(),
    ...state,
  } as unknown as UseQueryResult<T>;
}

describe("Async", () => {
  const list = (q: UseQueryResult<string[]>) => (
    <Async
      query={q}
      skeleton={<p>laden</p>}
      isEmpty={(items) => items.length === 0}
      empty={<EmptyState title="Nog niets" />}
    >
      {(items) => <p>{items.join(",")}</p>}
    </Async>
  );

  it("shows the skeleton while loading", () => {
    renderUi(list(query({ isPending: true })));
    expect(screen.getByText("laden")).toBeInTheDocument();
  });

  it("shows the failed state with the fixed text, and retry fetches again", async () => {
    const q = query<string[]>({ isError: true });
    const { user } = renderUi(list(q));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Dit kon niet worden geladen",
    );
    await user.click(
      screen.getByRole("button", { name: "Probeer het opnieuw" }),
    );
    expect(q.refetch).toHaveBeenCalledOnce();
  });

  it("shows empty for an empty list, and the content otherwise", () => {
    const { unmount } = renderUi(list(query({ data: [] })));
    expect(screen.getByText("Nog niets")).toBeInTheDocument();
    unmount();
    renderUi(list(query({ data: ["a", "b"] })));
    expect(screen.getByText("a,b")).toBeInTheDocument();
  });

  it("without data says does not exist and may not be seen in one sentence", () => {
    renderUi(
      <Async query={query<string | null>({ data: null })} skeleton={null}>
        {(value) => value}
      </Async>,
    );
    expect(
      screen.getByText("Dit bestaat niet, of je kunt er niet bij."),
    ).toBeInTheDocument();
  });
});

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Dossier vastleggen?"
        footer={<button onClick={() => setOpen(false)}>Annuleren</button>}
      >
        <p>Tekst</p>
      </Modal>
    </>
  );
}

describe("Modal", () => {
  it("opens as a dialog with its title, without a cross; Escape and Annuleren close it (O.10)", async () => {
    const { user } = renderUi(<ModalDemo />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const opener = screen.getByRole("button", { name: "Open" });
    const dialog = screen.getByRole("dialog", { name: "Dossier vastleggen?" });
    expect(dialog).toHaveAttribute("open");
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(dialog).not.toHaveAttribute("open");
    expect(opener).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.queryByRole("button", { name: "Sluiten", hidden: true })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Annuleren", hidden: true }));
    expect(dialog).not.toHaveAttribute("open");
  });
});

function ConfirmDemo({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const [open, setOpen] = useState(true);
  return (
    <ConfirmDialog
      open={open}
      onClose={() => setOpen(false)}
      title="Dossier vastleggen?"
      body="De antwoorden worden vastgelegd."
      confirmVerb="Vastleggen"
      onConfirm={onConfirm}
    />
  );
}

describe("ConfirmDialog", () => {
  it("repeats the verb on the button and closes after it worked", async () => {
    const onConfirm = vi.fn(() => Promise.resolve());
    const { user } = renderUi(<ConfirmDemo onConfirm={onConfirm} />);
    const dialog = screen.getByRole("dialog");
    // The first button of the footer has the focus: Annuleren, never the irreversible verb.
    expect(screen.getByRole("button", { name: "Annuleren" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Vastleggen" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(dialog).not.toHaveAttribute("open");
  });

  it("stays open and says so when it fails", async () => {
    const { user } = renderUi(
      <ConfirmDemo onConfirm={() => Promise.reject(new Error("x"))} />,
    );
    const dialog = screen.getByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Vastleggen" }));
    expect(dialog).toHaveAttribute("open");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Dat is niet gelukt. Probeer het opnieuw.",
    );
  });
});

describe("Dropdown", () => {
  it("opens with the keyboard, moves with the arrows, chooses with Enter and gives the focus back", async () => {
    const archive = vi.fn();
    const { user } = renderUi(
      <Dropdown
        trigger="Meer"
        items={[
          { label: "Bewerken", onSelect: vi.fn() },
          { label: "Archiveren", onSelect: archive, danger: true },
        ]}
      />,
    );
    await user.tab();
    const button = screen.getByRole("button", { name: "Meer" });
    expect(button).toHaveFocus();
    expect(hasFocusRing(button)).toBe(true);
    await user.keyboard("{ArrowDown}");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: "Bewerken" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Archiveren" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(archive).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(button).toHaveFocus();
  });

  it("closes on Escape with the focus on the button, and when the focus leaves", async () => {
    const { user } = renderUi(
      <>
        <Dropdown
          trigger="Meer"
          items={[{ label: "Bewerken", onSelect: vi.fn() }]}
        />
        <button>Verder</button>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Meer" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.getByRole("button", { name: "Meer" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.tab();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("puts the focus on the first item after a click, and closes on Escape while the focus is on the button", async () => {
    const { user } = renderUi(
      <Dropdown
        trigger="Meer"
        items={[
          { label: "Bewerken", onSelect: vi.fn() },
          { label: "Exporteren", onSelect: vi.fn() },
        ]}
      />,
    );
    const button = screen.getByRole("button", { name: "Meer" });
    await user.click(button);
    expect(screen.getByRole("menuitem", { name: "Bewerken" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Exporteren" })).toHaveFocus();
    act(() => button.focus());
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(button).toHaveFocus();
  });

  it("shows a header you cannot choose, which names the menu, and a line above an item", async () => {
    const out = vi.fn();
    const { user } = renderUi(
      <Dropdown
        trigger="Je account"
        header={<p>Pascal Meers</p>}
        items={[
          { label: "Instellingen", onSelect: vi.fn() },
          { label: "Uitloggen", onSelect: out, divider: true },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Je account" }));
    const menu = screen.getByRole("menu", { name: "Pascal Meers" });
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Instellingen", "Uitloggen"]);
    const line = screen.getByRole("separator");
    expect(menu.contains(line)).toBe(true);
    expect(line.nextElementSibling).toBe(screen.getByRole("menuitem", { name: "Uitloggen" }));
    await user.keyboard("{End}{Enter}");
    expect(out).toHaveBeenCalledOnce();
  });
});

function TabsDemo() {
  const [active, setActive] = useState("checklist");
  return (
    <>
      <Tabs
        tabs={[
          { key: "checklist", label: "Checklist" },
          { key: "docs", label: "Documenten", count: 3 },
          { key: "history", label: "Historie" },
        ]}
        active={active}
        onChange={setActive}
      />
      <div {...tabPanelProps(active)}>{active}</div>
    </>
  );
}

describe("Tabs", () => {
  it("has only the chosen tab in the Tab order, and the arrows choose", async () => {
    const { user } = renderUi(<TabsDemo />);
    await user.tab();
    const first = screen.getByRole("tab", { name: "Checklist" });
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}");
    const docs = screen.getByRole("tab", { name: "Documenten 3" });
    expect(docs).toHaveFocus();
    expect(docs).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByRole("tabpanel", { name: "Documenten 3" }),
    ).toHaveTextContent("docs");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Historie" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(first).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("tabpanel")).toHaveFocus();
  });

  it("puts something at the end on the same bottom line, outside the tabs", () => {
    renderUi(
      <Tabs
        tabs={[
          { key: "all", label: "Alle meldingen" },
          { key: "unread", label: "Ongelezen" },
        ]}
        active="all"
        onChange={vi.fn()}
        end={<a href="/instellingen/meldingen">Kies wat je per mail krijgt</a>}
      />,
    );
    const list = screen.getByRole("tablist");
    const link = screen.getByRole("link", { name: "Kies wat je per mail krijgt" });
    expect(list.contains(link)).toBe(false);
    expect(list.parentElement!.contains(link)).toBe(true);
    expect(list.parentElement!.className).toContain("border-b");
  });
});

describe("Switch", () => {
  function SwitchDemo() {
    const [on, setOn] = useState(false);
    return (
      <Switch
        name="remind"
        checked={on}
        onChange={setOn}
        label="Herinneringen sturen"
      />
    );
  }

  it("is a switch with its label, Space and a click on the label turn it", async () => {
    const { user, container } = renderUi(<SwitchDemo />);
    await user.tab();
    const toggle = screen.getByRole("switch", { name: "Herinneringen sturen" });
    expect(toggle).toHaveFocus();
    expect(hasFocusRing(toggle)).toBe(true);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(container.querySelector('input[name="remind"]')).toHaveValue("true");
    await user.click(screen.getByText("Herinneringen sturen"));
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });
});

describe("useToast", () => {
  function ToastDemo({ onRetry }: { onRetry: () => void }) {
    const toast = useToast();
    return (
      <>
        <button onClick={() => toast.confirm("Vastgelegd")}>Goed</button>
        <button
          onClick={() => toast.problem("Opslaan is niet gelukt.", { onRetry })}
        >
          Fout
        </button>
      </>
    );
  }

  it("lets a confirmation go by itself, in a region a screen reader reads", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = renderUi(
      <ToastProvider>
        <ToastDemo onRetry={vi.fn()} />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Goed" }));
    const region = screen.getByRole("region", { name: "Meldingen" });
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveTextContent("Vastgelegd");
    act(() => vi.advanceTimersByTime(toastDuration + 10));
    expect(region).not.toHaveTextContent("Vastgelegd");
    vi.useRealTimers();
  });

  it("keeps a problem until it is closed, with retry", async () => {
    const onRetry = vi.fn();
    const { user } = renderUi(
      <ToastProvider>
        <ToastDemo onRetry={onRetry} />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Fout" }));
    const region = screen.getByRole("region", { name: "Meldingen" });
    expect(region).toHaveTextContent("Opslaan is niet gelukt.");
    await user.click(
      screen.getByRole("button", { name: "Probeer het opnieuw" }),
    );
    expect(onRetry).toHaveBeenCalledOnce();
    expect(region).not.toHaveTextContent("Opslaan is niet gelukt.");
  });

  it("shows at most three at once", async () => {
    const { user } = renderUi(
      <ToastProvider>
        <ToastDemo onRetry={vi.fn()} />
      </ToastProvider>,
    );
    for (let i = 0; i < 5; i++)
      await user.click(screen.getByRole("button", { name: "Fout" }));
    expect(document.querySelectorAll("[data-toast]")).toHaveLength(3);
  });
});

describe("useToast in E (O.10)", () => {
  function Demo() {
    const toast = useToast();
    return (
      <>
        <button onClick={() => toast.confirm("Opgeslagen.")}>Goed</button>
        <button onClick={() => toast.problem("Niet gelukt.")}>Fout</button>
      </>
    );
  }

  it("a confirmation is a dark strip without a cross; a problem has a cross and stays", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = renderUi(
      <ToastProvider>
        <Demo />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Goed" }));
    const confirm = document.querySelector("[data-toast=confirm]")!;
    expect(confirm).toHaveClass("bg-text-primary", "text-text-inverse", "rounded-[10px]");
    expect(confirm.querySelector("button")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Fout" }));
    const problem = document.querySelector("[data-toast=problem]")!;
    expect(problem.querySelector("button[aria-label=Sluiten]")).not.toBeNull();
    act(() => vi.advanceTimersByTime(toastDuration * 3));
    expect(document.querySelector("[data-toast=confirm]")).toBeNull();
    expect(document.querySelector("[data-toast=problem]")).not.toBeNull();
    vi.useRealTimers();
  });

  it("stands in the middle, above a sticky bar through --sticky-bar-h", async () => {
    const { user } = renderUi(
      <ToastProvider>
        <Demo />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Goed" }));
    const region = screen.getByRole("region", { name: "Meldingen" });
    expect(region).toHaveClass("items-center");
    expect(region.getAttribute("style")).toContain("var(--sticky-bar-h, 0px)");
  });
});

describe("Modal and ConfirmDialog in E (O.10)", () => {
  it("size gives the width in the middle: 460, 500 by default, 540, 820", () => {
    const widths: Array<[("narrow" | "default" | "list" | "wide") | undefined, string]> = [
      ["narrow", "max-w-[460px]"],
      [undefined, "max-w-[500px]"],
      ["list", "max-w-[540px]"],
      ["wide", "max-w-[820px]"],
    ];
    for (const [size, width] of widths) {
      const { unmount } = renderUi(
        <Modal open onClose={() => {}} title="Venster" size={size}>
          <p>Tekst</p>
        </Modal>,
      );
      const dialog = screen.getByRole("dialog", { hidden: true });
      expect(dialog).toHaveClass(width, "m-auto", "rounded-xl");
      expect(dialog.className).not.toMatch(/mt-auto/);
      unmount();
    }
  });

  it("the handling stays off until the name is typed", async () => {
    const onConfirm = vi.fn(async () => {});
    const { user } = renderUi(
      <ConfirmDialog
        open
        onClose={() => {}}
        title="Festival Zuid verwijderen?"
        body="Dit kan niet terug."
        confirmVerb="Verwijderen"
        variant="danger"
        confirmText="Festival Zuid"
        onConfirm={onConfirm}
      />,
    );
    const button = screen.getByRole("button", { name: "Verwijderen", hidden: true });
    expect(button).toBeDisabled();
    const field = screen.getByLabelText("Typ Festival Zuid om te bevestigen");
    await user.type(field, "Festival");
    expect(button).toBeDisabled();
    await user.type(field, " Zuid");
    expect(button).toBeEnabled();
    await user.click(button);
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
