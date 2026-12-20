// T5 Berichten (step B.4, T05, ARCHITECTUUR 3.49): the list, a new post, editing with a preview, and the
// three states of saving. save-post is a pretend fetch.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminLayout from "~/app/AdminLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import AdminPostPage from "~/modules/admin/pages/AdminPostPage";
import AdminPostsPage from "~/modules/admin/pages/AdminPostsPage";
import { slugFrom, toFields, toSource } from "~/modules/admin/postSource";
import { fakeSupabase } from "~/test/fakeSupabase";

const user = { id: "u1", email: "pascal@kordis.nl" };

const existing = `---
title: Een klus in Duitsland
description: Wat je vooraf regelt.
date: 2026-12-20
category: tips
author: Kordis
---

Een opbouw in Keulen.

## De A1-verklaring

Bij de SVB.
`;

const list = [
  { folder: "blog", slug: "klus-in-duitsland", sha: "s1", title: "Een klus in Duitsland", category: "tips", date: "2026-12-20", lastCheckedAt: null, draft: false, invalid: false },
  { folder: "blog", slug: "concept", sha: "s2", title: "Nog niet af", category: "new", date: "2026-12-19", lastCheckedAt: null, draft: true, invalid: false },
  { folder: "uitleg", slug: "twijfel", sha: "s3", title: "Twijfel", category: null, date: null, lastCheckedAt: "2026-01-02", draft: false, invalid: false },
];

type Answer = (body: Record<string, unknown>) => unknown;
let answer: Answer;
const sent: Array<Record<string, unknown>> = [];

beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  sent.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      sent.push(body);
      return new Response(JSON.stringify(answer(body)));
    }),
  );
  fakeSupabase({ user, rpc: { admin_step: "ok" } });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

function open(path: string) {
  const router = createMemoryRouter(
    [
      {
        Component: AdminLayout,
        children: [
          { path: "/beheer/berichten", Component: AdminPostsPage },
          { path: "/beheer/berichten/nieuw", Component: AdminPostPage },
          { path: "/beheer/berichten/:folder/:slug", Component: AdminPostPage },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

const saves = () => sent.filter((b) => b.action === "save");

describe("T5 Berichten (B.4)", () => {
  it("lists the articles of Backstage and Uitleg, concepts and stale ones marked", async () => {
    answer = () => ({ ok: true, data: { posts: list } });
    open("/beheer/berichten");
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Berichten" }).getAttribute("aria-current")).toBe("page");
    const concept = await waitFor(() => {
      const row = document.querySelector('[data-post="blog/concept"]');
      expect(row).not.toBeNull();
      return row as HTMLElement;
    });
    expect(concept.textContent).toContain("Concept");
    expect(document.querySelector('[data-post="uitleg/twijfel"]')!.textContent).toContain("Verouderd");
    expect(document.querySelector('[data-post="uitleg/twijfel"]')!.textContent).toContain("Nagekeken op 02-01-2026");
    expect(within(document.querySelector('[data-post="blog/klus-in-duitsland"]')!).getByRole("link", { name: "Bewerken" }).getAttribute("href")).toBe(
      "/beheer/berichten/blog/klus-in-duitsland",
    );
    expect(screen.getAllByRole("link", { name: "Nieuw bericht" })[0]!.getAttribute("href")).toBe("/beheer/berichten/nieuw");
  });

  it("a new post takes its address from the title, previews, and saves; a head that fails says what to fix", async () => {
    answer = (body) =>
      body.action === "list"
        ? { ok: true, data: { posts: list } }
        : saves().length === 1
          ? { ok: true, data: { saved: false, issues: [{ field: "description", code: "missing" }, { field: "sources.0.url", code: "invalid" }] } }
          : { ok: true, data: { saved: true, sha: "nieuw", wording: { words: [], dash: false } } };
    const router = open("/beheer/berichten/nieuw");
    await userEvent.type(await screen.findByLabelText("Titel"), "Wat een A1 is");
    expect((screen.getByLabelText("Adres") as HTMLInputElement).value).toBe("wat-een-a1-is");
    await userEvent.type(screen.getByLabelText("Tekst in Markdown"), "Het begint met papier.");
    expect(document.querySelector("[data-preview]")).toBeNull();
    await userEvent.click(screen.getByRole("tab", { name: "Naast elkaar" }));
    const preview = document.querySelector("[data-preview]") as HTMLElement;
    expect(preview.textContent).toContain("Het voorbeeld verschijnt als de kop klopt.");
    await userEvent.click(screen.getAllByRole("button", { name: "Opslaan" })[0]!);
    const issues = await waitFor(() => {
      const found = document.querySelector("[data-issues]");
      expect(found).not.toBeNull();
      return found as HTMLElement;
    });
    expect(issues.textContent).toContain("Omschrijving: dit ontbreekt.");
    expect(issues.textContent).toContain("Bron 1, Link: dit klopt niet.");
    await userEvent.type(screen.getByLabelText("Omschrijving"), "Kort.");
    await waitFor(() => expect(preview.textContent).toContain("Het begint met papier."));
    await userEvent.click(screen.getAllByRole("button", { name: "Opslaan" })[0]!);
    await waitFor(() => expect(router.state.location.pathname).toBe("/beheer/berichten/blog/wat-een-a1-is"));
    const last = saves().at(-1)!;
    expect(last).toMatchObject({ folder: "blog", slug: "wat-een-a1-is", sha: null });
    expect(String(last.source)).toContain("title: Wat een A1 is");
    expect(String(last.source)).toContain("draft: true");
  });

  it("edits an existing post with its version, keeps fields it does not show, and reports banned words", async () => {
    answer = (body) =>
      body.action === "get"
        ? { ok: true, data: { source: existing, sha: "s1" } }
        : body.action === "list"
          ? { ok: true, data: { posts: list } }
          : { ok: true, data: { saved: true, sha: "s9", wording: { words: ["veilig"], dash: false } } };
    open("/beheer/berichten/blog/klus-in-duitsland");
    const body = (await screen.findByLabelText("Tekst in Markdown")) as HTMLTextAreaElement;
    expect(body.value).toContain("Een opbouw in Keulen.");
    await userEvent.click(screen.getByRole("tab", { name: "Voorbeeld" }));
    expect(screen.queryByLabelText("Tekst in Markdown")).toBeNull();
    expect((document.querySelector("[data-preview]") as HTMLElement).textContent).toContain("De A1-verklaring");
    await userEvent.click(screen.getByRole("tab", { name: "Schrijven" }));
    await userEvent.type(screen.getByLabelText("Tekst in Markdown"), " Dat is veilig – denk je.");
    const wording = document.querySelector("[data-wording]") as HTMLElement;
    expect(wording.textContent).toContain("Deze woorden gebruiken we niet: veilig.");
    expect(wording.textContent).toContain("gedachtestreepje");
    await userEvent.click(screen.getAllByRole("button", { name: "Opslaan" })[0]!);
    expect(await screen.findByText("Opgeslagen. Het bericht staat binnen enkele minuten live.")).toBeTruthy();
    const last = saves().at(-1)!;
    expect(last).toMatchObject({ folder: "blog", slug: "klus-in-duitsland", sha: "s1" });
    expect(String(last.source)).toContain("author: Kordis");
  });

  it("GitHub away keeps what is filled in, with a retry; a conflict loads the new version", async () => {
    let version = 1;
    let fail = "unavailable";
    answer = (body) =>
      body.action === "get"
        ? { ok: true, data: { source: version === 1 ? existing : existing.replace("Een opbouw in Keulen.", "Een beurs in Düsseldorf."), sha: `s${version}` } }
        : body.action === "list"
          ? { ok: true, data: { posts: list } }
          : { ok: false, error: { code: fail } };
    open("/beheer/berichten/blog/klus-in-duitsland");
    const body = (await screen.findByLabelText("Tekst in Markdown")) as HTMLTextAreaElement;
    await userEvent.type(body, " Extra.");
    await userEvent.click(screen.getAllByRole("button", { name: "Opslaan" })[0]!);
    expect(await screen.findByText("Opslaan lukte niet. Wat je hebt ingevuld, staat er nog.")).toBeTruthy();
    expect(body.value).toContain("Extra.");
    fail = "conflict";
    version = 2;
    await userEvent.click(screen.getByRole("button", { name: "Probeer het opnieuw" }));
    await waitFor(() => expect((screen.getByLabelText("Tekst in Markdown") as HTMLTextAreaElement).value).toContain("Een beurs in Düsseldorf."));
    expect(screen.getByText("Iemand heeft dit bericht intussen gewijzigd. De nieuwe versie staat nu hier.")).toBeTruthy();
    expect(saves().at(-1)).toMatchObject({ sha: "s1" });
  });

  it("a new post with an address that exists already says so", async () => {
    answer = (body) => (body.action === "list" ? { ok: true, data: { posts: list } } : { ok: false, error: { code: "conflict" } });
    open("/beheer/berichten/nieuw");
    await userEvent.type(await screen.findByLabelText("Titel"), "Twijfel");
    await userEvent.click(screen.getAllByRole("button", { name: "Opslaan" })[0]!);
    expect(await screen.findByText("Er is al een artikel met dit adres. Kies een andere titel.")).toBeTruthy();
  });

  it("turns a source into fields and back without losing the head", () => {
    const fields = toFields(existing);
    expect(fields).toMatchObject({ title: "Een klus in Duitsland", date: "2026-12-20", category: "tips", rest: { author: "Kordis" } });
    expect(toFields(toSource("blog", fields))).toEqual(fields);
    expect(slugFrom("Één klus: in Duitsland!")).toBe("een-klus-in-duitsland");
  });
});
