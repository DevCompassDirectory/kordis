// J9 Terugblik (P.16), inside the shell of the app with a pretend Supabase and a pretend submit-review.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import RequireReviews from "~/app/guards/RequireReviews";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import ReviewPage from "~/modules/reviews/pages/ReviewPage";
import ReviewsPage from "~/modules/reviews/pages/ReviewsPage";
import {
  missingParts,
  type Review,
  type ReviewRow,
  splitTabs,
  submitOutcome,
  theirsOf,
  viewOf,
} from "~/modules/reviews/reviews";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const submit = vi.hoisted(() => vi.fn());
vi.mock("~/core/auth/session", async (actual) => ({
  ...(await actual<typeof import("~/core/auth/session")>()),
  callWithSession: submit,
}));

const row = (over: Partial<ReviewRow>): ReviewRow => ({
  bookingId: "b1",
  side: "hiring_org",
  projectName: "Festival Noord",
  otherName: "Sven Rigging",
  startsOn: "2026-12-10",
  endsOn: "2026-12-12",
  lastDay: "2026-12-12",
  until: "2026-12-26",
  open: true,
  given: false,
  readable: false,
  received: false,
  ...over,
});

const rows: ReviewRow[] = [
  row({ bookingId: "b1" }),
  row({
    bookingId: "b2",
    projectName: "Andre Rieu",
    given: true,
    readable: false,
  }),
  row({
    bookingId: "b3",
    projectName: "Kerstmarkt",
    given: true,
    readable: true,
    received: true,
    open: false,
  }),
  // Closed without anything given: in no tab to fill in.
  row({ bookingId: "b4", projectName: "Oud", open: false }),
];

const job = (over: Partial<Review> = {}): Review => ({
  bookingId: "b1",
  side: "hiring_org",
  projectId: "p1",
  projectName: "Festival Noord",
  otherName: "Sven Rigging",
  orgName: "Meers EventSupport",
  roles: ["Rigger"],
  startsOn: "2026-12-10",
  endsOn: "2026-12-12",
  lastDay: "2026-12-12",
  until: "2026-12-26",
  state: "open",
  readable: false,
  mine: null,
  theirs: null,
  ...over,
});

function open(
  options: {
    role?: string;
    path?: string;
    list?: ReviewRow[] | null;
    review?: Review | null;
    kind?: "company" | "sole_trader";
  } = {},
) {
  const {
    role = "owner",
    path = "/terugblik/b1",
    list = rows,
    kind = "company",
  } = options;
  const review = "review" in options ? options.review : job();
  const fake = fakeSupabase({
    user: { id: "u1", email: "pascal@meers.nl" },
    tables: {
      org_members: [membership("a", "Meers EventSupport", kind, role)],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [
        {
          org_id: "a",
          module_key: "core",
          is_active: true,
          source: "pilot",
          valid_until: "2099-12-31",
        },
      ],
      profiles: [
        {
          id: "u1",
          first_name: "Pascal",
          last_name: "Meers",
          email: "pascal@meers.nl",
          phone: null,
        },
      ],
    },
    rpc: {
      admin_step: "none",
      org_owner_name: "Pascal Meers",
      my_reviews: list,
      review_for_booking: review,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          {
            Component: RequireReviews,
            children: [
              { path: "/terugblik", Component: ReviewsPage },
              { path: "/terugblik/:id", Component: ReviewPage },
            ],
          },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

beforeEach(() => {
  submit.mockReset();
  submit.mockResolvedValue({ ok: true, data: { readable: false, mailed: 0 } });
});

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

const reviewCalls = () =>
  submit.mock.calls.filter(([name]) => name === "submit-review");

async function choose(
  user: ReturnType<typeof userEvent.setup>,
  part: string,
  label: string,
) {
  const block = document.querySelector<HTMLElement>(
    `[data-review-part="${part}"]`,
  )!;
  await user.click(within(block).getByRole("radio", { name: label }));
}

describe("J9 Terugblik, the pure parts", () => {
  it("the three tabs split as J9 3 says: to fill in, given, received", () => {
    const split = splitTabs(rows);
    expect(split.todo.map((r) => r.bookingId)).toEqual(["b1"]);
    expect(split.given.map((r) => r.bookingId)).toEqual(["b2", "b3"]);
    expect(split.received.map((r) => r.bookingId)).toEqual(["b3"]);
  });

  it("each part asks a choice, and the page knows its view and the other side", () => {
    expect(
      missingParts("hiring_org", { result: "good", times: "good" }),
    ).toEqual(["contact", "preparation"]);
    expect(
      missingParts("worker", {
        assignment: "good",
        agreements: "unknown",
        contact: "not_good",
        site: "good",
      }),
    ).toEqual([]);
    expect(viewOf(job({ state: "none" }))).toBe("none");
    expect(viewOf(job({ state: "not_yet" }))).toBe("not_yet");
    expect(viewOf(job())).toBe("form");
    expect(viewOf(job({ state: "closed" }))).toBe("closed");
    expect(theirsOf(job())).toBe("pending");
    expect(theirsOf(job({ readable: true }))).toBe("none");
  });

  it("the codes of submit-review become what the page says", () => {
    expect(submitOutcome({ ok: true, data: { readable: false } })).toBe("ok");
    expect(submitOutcome({ ok: true, data: { readable: true } })).toBe(
      "okBoth",
    );
    expect(
      submitOutcome({
        ok: false,
        error: { code: "conflict", reason: "already" },
      }),
    ).toBe("already");
    expect(
      submitOutcome({ ok: false, error: { code: "locked", reason: "closed" } }),
    ).toBe("closed");
    expect(submitOutcome({ ok: false, error: { code: "unavailable" } })).toBe(
      "failed",
    );
    expect(submitOutcome({ ok: false, error: { code: "invalid_input" } })).toBe(
      "failed",
    );
  });
});

describe("J9 Terugblik, the list", () => {
  it("reads my_reviews with the active party and shows the rows of each tab", async () => {
    const { calls, user } = open({ path: "/terugblik" });
    await screen.findByText("Festival Noord");
    expect(calls.find((c) => c.name === "my_reviews")!.args).toEqual({
      p_org: "a",
    });
    expect(document.body.textContent).toContain("Invullen kan tot 26-12-2026");
    expect(
      screen.getByRole("link", { name: "Invullen" }).getAttribute("href"),
    ).toBe("/terugblik/b1");
    await user.click(screen.getByRole("tab", { name: "Gegeven" }));
    expect(await screen.findByText("Andre Rieu")).toBeTruthy();
    expect(
      screen.getByText("Nog niet te lezen voor Sven Rigging"),
    ).toBeTruthy();
    expect(screen.getByText("Sven Rigging kan hem lezen")).toBeTruthy();
    await user.click(screen.getByRole("tab", { name: "Gekregen" }));
    expect(await screen.findByText("Kerstmarkt")).toBeTruthy();
    expect(screen.queryByText("Andre Rieu")).toBeNull();
    expect(
      screen.getByText(
        "Wat zzp'ers over Meers EventSupport schrijven, leest alleen Meers EventSupport.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(/Een terugblik staat los van het dossier/),
    ).toBeTruthy();
  });

  it("the zzp'er reads in Gekregen that it is not on his passport, with the way there", async () => {
    const { user } = open({
      path: "/terugblik?tab=received",
      kind: "sole_trader",
      list: [],
    });
    await screen.findByText(/Je hebt nog geen terugblik gekregen/);
    expect(
      screen
        .getByRole("link", { name: "Naar je paspoort" })
        .getAttribute("href"),
    ).toBe("/paspoort");
    await user.click(screen.getByRole("tab", { name: "In te vullen" }));
    expect(await screen.findByText(/Er is niets in te vullen/)).toBeTruthy();
  });

  it("a medewerker and a crewlid get no list and no job: common.error.notFound", async () => {
    for (const role of ["employee", "crew"]) {
      const { calls } = open({ role, path: "/terugblik" });
      expect(
        await screen.findByText("Dit bestaat niet, of je kunt er niet bij."),
      ).toBeTruthy();
      expect(
        calls.some(
          (c) => c.name === "my_reviews" || c.name === "review_for_booking",
        ),
      ).toBe(false);
      resetSessionForTest();
      setSupabaseForTest(undefined);
      document.body.innerHTML = "";
      localStorage.clear();
    }
  });
});

describe("J9 Terugblik, one job", () => {
  it("shows the job and the four parts of the company as words, never a colour, a number or stars", async () => {
    open();
    expect(
      await screen.findByRole("heading", {
        name: "Terugblik op Festival Noord",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Met Sven Rigging · Als Rigger · 10-12-2026 tot en met 12-12-2026/,
      ),
    ).toBeTruthy();
    expect(screen.getByText("Invullen kan tot 26-12-2026.")).toBeTruthy();
    expect(
      screen.getByText(
        /Wat Sven Rigging schrijft, lees je zodra jullie allebei invulden/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Was Sven Rigging er op de afgesproken dagen en tijden?",
      ),
    ).toBeTruthy();
    const parts = [...document.querySelectorAll("[data-review-part]")].map(
      (p) => p.getAttribute("data-review-part"),
    );
    expect(parts).toEqual(["result", "times", "contact", "preparation"]);
    const page = document.querySelector<HTMLElement>('[data-page="review"]')!;
    expect(within(page).getAllByRole("radio")).toHaveLength(16);
    expect(page.innerHTML).not.toMatch(
      /(green|orange|success|warning|outcome)-/,
    );
    expect(page.textContent).not.toMatch(/★|☆|\b[1-5]\s*\/\s*5\b|gemiddeld/i);
  });

  it("a part without a choice blocks sending, and says so at that part", async () => {
    const { user } = open();
    await screen.findByText("Was het werk zoals afgesproken?");
    await choose(user, "result", "Goed");
    await choose(user, "times", "Kon beter");
    await choose(user, "contact", "Goed");
    await user.click(
      screen.getAllByRole("button", { name: "Terugblik versturen" })[0]!,
    );
    const block = document.querySelector<HTMLElement>(
      '[data-review-part="preparation"]',
    )!;
    expect(
      within(block).getByText("Kies bij dit onderdeel een antwoord."),
    ).toBeTruthy();
    expect(
      screen.getAllByText("Kies bij dit onderdeel een antwoord."),
    ).toHaveLength(1);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(reviewCalls()).toHaveLength(0);
  });

  it("sends submit-review once, only after the confirmation", async () => {
    const { user } = open();
    await screen.findByText("Was het werk zoals afgesproken?");
    await choose(user, "result", "Goed");
    await choose(user, "times", "Kon beter");
    await choose(user, "contact", "Niet goed");
    await choose(user, "preparation", "Weet ik niet");
    await user.type(screen.getByRole("textbox"), "Netjes opgebouwd.");
    await user.click(
      screen.getAllByRole("button", { name: "Terugblik versturen" })[0]!,
    );
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(
        /Na het versturen kun je hem niet meer wijzigen/,
      ),
    ).toBeTruthy();
    expect(reviewCalls()).toHaveLength(0);
    await user.click(within(dialog).getByRole("button", { name: "Versturen" }));
    await waitFor(() => expect(reviewCalls()).toHaveLength(1));
    expect(reviewCalls()[0]![1]).toEqual({
      bookingId: "b1",
      answers: {
        result: "good",
        times: "could_be_better",
        contact: "not_good",
        preparation: "unknown",
      },
      note: "Netjes opgebouwd.",
    });
    expect(await screen.findByText("Je terugblik is verstuurd.")).toBeTruthy();
  });

  it("on failure what was chosen and written stays, with the line that it was not sent", async () => {
    submit.mockResolvedValue({ ok: false, error: { code: "unavailable" } });
    const { user } = open();
    await screen.findByText("Was het werk zoals afgesproken?");
    for (const part of ["result", "times", "contact", "preparation"])
      await choose(user, part, "Goed");
    await user.type(screen.getByRole("textbox"), "Prima");
    await user.click(
      screen.getAllByRole("button", { name: "Terugblik versturen" })[0]!,
    );
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Versturen",
      }),
    );
    expect(
      await screen.findByText(/Je terugblik is niet verstuurd/),
    ).toBeTruthy();
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe(
      "Prima",
    );
    const result = document.querySelector<HTMLElement>(
      '[data-review-part="result"]',
    )!;
    expect(
      (within(result).getByRole("radio", { name: "Goed" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
  });

  it("after sending: what I gave and that the other cannot read it yet; theirs is not shown while null", async () => {
    open({
      review: job({
        mine: {
          parts: {
            result: "good",
            times: "good",
            contact: "could_be_better",
            preparation: "unknown",
          },
          note: null,
          submittedAt: "2026-12-20T10:00:00+01:00",
          submittedBy: "Pascal Meers",
        },
      }),
    });
    expect(
      await screen.findByRole("heading", { name: "Jouw terugblik" }),
    ).toBeTruthy();
    expect(
      screen.getByText("Verstuurd door Pascal Meers op 20-12-2026"),
    ).toBeTruthy();
    expect(screen.getByText("Kon beter")).toBeTruthy();
    expect(screen.getByText("Geen toelichting.")).toBeTruthy();
    expect(
      screen.getByText(
        /Sven Rigging leest deze terugblik zodra jullie allebei invulden/,
      ),
    ).toBeTruthy();
    const theirs = document.querySelector<HTMLElement>(
      '[data-review-given="theirs"]',
    )!;
    expect(
      within(theirs).getByText(/Sven Rigging kan nog invullen tot 26-12-2026/),
    ).toBeTruthy();
    expect(within(theirs).queryByRole("term")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Terugblik versturen" }),
    ).toBeNull();
  });

  it("a colleague reads De terugblik van the company, and both once readable", async () => {
    open({
      review: job({
        readable: true,
        mine: {
          parts: {
            result: "good",
            times: "good",
            contact: "good",
            preparation: "good",
          },
          note: "Top",
          submittedAt: "2026-12-20T10:00:00+01:00",
          submittedBy: "Petra Planner",
        },
        theirs: {
          parts: {
            assignment: "good",
            agreements: "not_good",
            contact: "good",
            site: "unknown",
          },
          note: null,
          submittedAt: "2026-12-21T10:00:00+01:00",
          submittedBy: "Sven Rigging",
        },
      }),
    });
    expect(
      await screen.findByRole("heading", {
        name: "De terugblik van Meers EventSupport",
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "De terugblik van Sven Rigging" }),
    ).toBeTruthy();
    expect(
      screen.getByText("Sven Rigging kan deze terugblik lezen."),
    ).toBeTruthy();
    expect(screen.getByText("Niet goed")).toBeTruthy();
  });

  it("the states without a form: none, not yet, closed, and a job he may not see", async () => {
    open({ review: job({ state: "none" }) });
    expect(
      await screen.findByText(
        "Bij deze klus hoort geen terugblik, omdat er niet op gewerkt is.",
      ),
    ).toBeTruthy();
    expect(screen.queryByRole("radio")).toBeNull();
    resetSessionForTest();
    document.body.innerHTML = "";
    open({ review: job({ state: "not_yet" }) });
    expect(
      await screen.findByText(
        "De terugblik begint de dag na de laatste dag van de klus.",
      ),
    ).toBeTruthy();
    resetSessionForTest();
    document.body.innerHTML = "";
    open({ review: job({ state: "closed", readable: true }) });
    expect(
      await screen.findByText(
        "Invullen kon tot 26-12-2026. Dat kan nu niet meer.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Sven Rigging heeft geen terugblik gegeven."),
    ).toBeTruthy();
    resetSessionForTest();
    document.body.innerHTML = "";
    open({ review: null });
    expect(
      await screen.findByText("Dit bestaat niet, of je kunt er niet bij."),
    ).toBeTruthy();
  });

  it("a colleague who sent first: review.error.already, and the page reads again", async () => {
    submit.mockResolvedValue({
      ok: false,
      error: { code: "conflict", reason: "already" },
    });
    const { user, calls } = open();
    await screen.findByText("Was het werk zoals afgesproken?");
    for (const part of ["result", "times", "contact", "preparation"])
      await choose(user, part, "Goed");
    await user.click(
      screen.getAllByRole("button", { name: "Terugblik versturen" })[0]!,
    );
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Versturen",
      }),
    );
    expect(
      await screen.findByText(
        /Iemand van Meers EventSupport heeft voor deze klus al een terugblik verstuurd/,
      ),
    ).toBeTruthy();
    await waitFor(() =>
      expect(
        calls.filter((c) => c.name === "review_for_booking").length,
      ).toBeGreaterThan(1),
    );
  });
});
