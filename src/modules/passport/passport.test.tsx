// F1 Werk-paspoort (step 1.2, ARCHITECTUUR 3.57), inside the shell of the app, with a pretend Supabase.
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { addDays, today } from "~/core/i18n/format";
import PassportPage from "~/modules/passport/pages/PassportPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const user = { id: "u1", email: "mark@dewitlicht.nl" };
const day = (offset: number) => addDays(today(), offset);
const types = [
  {
    key: "vca_basic",
    name: { nl: "VCA Basis" },
    group_key: "safety",
    typical_validity_months: null,
    sort_order: 10,
    is_active: true,
  },
  {
    key: "forklift",
    name: { nl: "Heftruck" },
    group_key: "equipment",
    typical_validity_months: null,
    sort_order: 100,
    is_active: true,
  },
  {
    key: "other",
    name: { nl: "Anders, met een eigen naam" },
    group_key: "other",
    typical_validity_months: null,
    sort_order: 999,
    is_active: true,
  },
];
const certificate = (
  id: string,
  type: string,
  validUntil: string | null,
  extra: Record<string, unknown> = {},
) => ({
  id,
  profile_id: "u1",
  type_key: type,
  custom_name: null,
  issuer_name: "Opleider",
  certificate_number: null,
  issued_on: null,
  valid_until: validUntil,
  file_path: `u1/${id}`,
  archived_at: null,
  ...extra,
});
const organization = {
  id: "z1",
  kind: "sole_trader",
  name: "Mark de Wit Licht",
  trade_name: null,
  country_code: "NL",
  registration_kind: "kvk",
  registration_number: "12345678",
  registration_verified_at: "2026-12-01T10:00:00+01:00",
};

function open({
  kind = "sole_trader",
  role = "owner",
  certificates = [] as Array<Record<string, unknown>>,
  insurances = [] as Array<Record<string, unknown>>,
  intakes = [] as Array<Record<string, unknown>>,
  reviews = [] as Array<Record<string, unknown>>,
  showReviews = false,
  rpc = {},
  uploadError,
}: {
  kind?: "company" | "sole_trader";
  role?: string;
  certificates?: Array<Record<string, unknown>>;
  insurances?: Array<Record<string, unknown>>;
  intakes?: Array<Record<string, unknown>>;
  reviews?: Array<Record<string, unknown>>;
  showReviews?: boolean;
  rpc?: Record<string, unknown>;
  uploadError?: string;
} = {}) {
  const fake = fakeSupabase({
    user,
    uploadError,
    tables: {
      org_members: [
        membership(
          "z1",
          kind === "company" ? "Stagelight BV" : "Mark de Wit Licht",
          kind,
          role,
        ),
      ],
      profiles: [
        {
          id: "u1",
          first_name: "Mark",
          last_name: "de Wit",
          email: user.email,
          phone: null,
          show_reviews: showReviews,
        },
      ],
      reviews,
      certificate_types: types,
      profile_certificates: certificates,
      org_insurances: insurances,
      profile_intakes: intakes,
      organizations: [organization],
    },
    rpc: {
      admin_step: "none",
      add_certificate: "new-id",
      add_insurance: "ins-id",
      delete_certificate: [{ outcome: "deleted", file_path: "u1/c1" }],
      my_reviews: [],
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [{ path: "/paspoort", Component: PassportPage }],
      },
    ],
    { initialEntries: ["/paspoort"] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, user: userEvent.setup() };
}

const pdf = () =>
  new File(["%PDF"], "mijn-scan.pdf", { type: "application/pdf" });

async function page() {
  return screen.findByText(/Je paspoort is compleet|Nog niet in je paspoort/);
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("F1 Werk-paspoort (1.2)", () => {
  it("shows the certificates per group, what is missing in words, and what asks attention", async () => {
    open({
      certificates: [
        certificate("c1", "vca_basic", day(400)),
        certificate("c2", "forklift", day(10)),
        certificate("c3", "forklift", day(-200), {
          archived_at: "2026-01-01T10:00:00Z",
        }),
      ],
    });
    expect((await page()).textContent).toBe(
      "Nog niet in je paspoort: de ondernemers-intake, een verzekering.",
    );
    expect(
      document.querySelector("[data-group=safety]")!.textContent,
    ).toContain("VCA Basis");
    // Who issued it stands in the text column, under the date, so on a phone it stays above Meer.
    expect(
      document.querySelector("[data-group=equipment] [data-deadline-detail]")!
        .textContent,
    ).toBe("Uitgegeven door Opleider");
    expect(
      document.querySelector("[data-block=attention]")!.textContent,
    ).toContain("Heftruck");
    expect(
      document.querySelector("[data-block=attention]")!.textContent,
    ).not.toContain("VCA Basis");
    expect(
      document.querySelector("[data-block=archive]")!.closest("details")!.open,
    ).toBe(false);
    expect(screen.getByText("Archief")).toBeTruthy();
    expect(
      document.querySelector("[data-block=business]")!.textContent,
    ).toContain("KvK 12345678");
    expect(
      document.querySelector("[data-block=business]")!.textContent,
    ).toContain("Nog niet ingevuld");
    expect(
      screen.getByText(
        "Kordis controleert niet of een certificaat echt is. Dat doet je opdrachtgever.",
      ),
    ).toBeTruthy();
    expect(document.querySelector("[data-block=sharing]")).not.toBeNull();
  });

  it("says the passport is complete when nothing is missing", async () => {
    open({
      certificates: [certificate("c1", "vca_basic", day(400))],
      insurances: [
        {
          id: "i1",
          org_id: "z1",
          kind: "Aansprakelijkheid",
          insurer: "Verzekeraar",
          policy_number: "P-1",
          insured_amount_cents: 250000000,
          valid_until: day(300),
          file_path: "z1/i1",
          archived_at: null,
        },
      ],
      intakes: [
        {
          profile_id: "u1",
          valid_until: day(200),
          filled_at: "2026-06-01T10:00:00+02:00",
        },
      ],
    });
    expect((await page()).textContent).toBe("Je paspoort is compleet.");
    expect(
      document.querySelector("[data-block=insurances] [data-deadline-detail]")!
        .textContent,
    ).toMatch(/^Bij Verzekeraar · P-1 · €\s2\.500\.000,00$/);
    expect(document.querySelector("[data-intake=filled]")).not.toBeNull();
  });

  it("an empty passport explains itself and starts at the first certificate", async () => {
    open();
    await page();
    expect(screen.getByText("Je paspoort is van jou")).toBeTruthy();
    expect(
      screen.getByText(
        "Nog geen certificaten. Voeg toe wat je hebt, dan hoef je het bij een klus niet meer op te sturen.",
      ),
    ).toBeTruthy();
    // Mijn voorwaarden (step 1.4): the way to lay them down.
    const terms = document.querySelector("[data-block=terms]") as HTMLElement;
    expect(terms.textContent).toContain("Leg je prijs en voorwaarden vast");
    expect(terms.querySelector("a")?.getAttribute("href")).toBe(
      "/paspoort/voorwaarden",
    );
  });

  it("adds a certificate: the file goes into the own folder first, then the function points at it", async () => {
    const fake = open();
    await page();
    await fake.user.click(
      screen.getByRole("button", { name: "Voeg je eerste certificaat toe" }),
    );
    const dialog = await screen.findByRole("dialog");
    await pickOption(fake.user, 
      within(dialog).getByLabelText("Soort"),
      "Heftruck",
    );
    fireEvent.change(within(dialog).getByLabelText("Vervaldatum"), {
      target: { value: day(700) },
    });
    fireEvent.change(
      within(dialog).getByLabelText("Kies een bestand of maak een foto"),
      { target: { files: [pdf()] } },
    );
    await fake.user.click(
      within(dialog).getByRole("button", { name: "Certificaat toevoegen" }),
    );
    await screen.findByText("Het certificaat staat in je paspoort.");
    const upload = fake.files.find((f) => f.action === "upload")!;
    expect(upload.bucket).toBe("certificates");
    expect(upload.path).toMatch(/^u1\/[0-9a-f-]{36}$/);
    const call = fake.calls.find((c) => c.name === "add_certificate")!
      .args as Record<string, unknown>;
    expect(call).toMatchObject({
      p_type: "forklift",
      p_valid_until: day(700),
      p_file_path: upload.path,
    });
    expect(document.body.textContent).not.toContain("mijn-scan");
  });

  it("asks for what is missing before anything goes up, and Anders needs a name", async () => {
    const fake = open();
    await page();
    await fake.user.click(
      screen.getByRole("button", { name: "Voeg je eerste certificaat toe" }),
    );
    const dialog = await screen.findByRole("dialog");
    await pickOption(fake.user, 
      within(dialog).getByLabelText("Soort"),
      "Anders",
    );
    await fake.user.click(
      within(dialog).getByRole("button", { name: "Certificaat toevoegen" }),
    );
    expect(
      within(dialog).getByText("Vul de naam van het certificaat in."),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        "Vul de vervaldatum in, of zet aan dat het certificaat niet verloopt.",
      ),
    ).toBeTruthy();
    expect(
      within(dialog).getByText("Voeg het certificaat toe als bestand of foto."),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        "Een opdrachtgever die een bepaalde soort vraagt, herkent dit niet vanzelf. Hij ziet het wel in je paspoort.",
      ),
    ).toBeTruthy();
    expect(fake.files).toHaveLength(0);
  });

  it("a failed upload says so and keeps what was typed; a refusal takes the file down again", async () => {
    const fake = open({ uploadError: "Internal" });
    await page();
    await fake.user.click(
      screen.getByRole("button", { name: "Voeg je eerste certificaat toe" }),
    );
    const dialog = await screen.findByRole("dialog");
    await pickOption(fake.user, 
      within(dialog).getByLabelText("Soort"),
      "VCA Basis",
    );
    await fake.user.click(
      within(dialog).getByLabelText("Dit certificaat verloopt niet"),
    );
    await fake.user.type(
      within(dialog).getByLabelText(/Uitgegeven door/),
      "VCA-school",
    );
    fireEvent.change(
      within(dialog).getByLabelText("Kies een bestand of maak een foto"),
      { target: { files: [pdf()] } },
    );
    await fake.user.click(
      within(dialog).getByRole("button", { name: "Certificaat toevoegen" }),
    );
    expect(
      await within(dialog).findByText(
        "Uploaden is niet gelukt. Probeer het opnieuw.",
      ),
    ).toBeTruthy();
    expect(
      (within(dialog).getByLabelText(/Uitgegeven door/) as HTMLInputElement)
        .value,
    ).toBe("VCA-school");
    expect(fake.calls.some((c) => c.name === "add_certificate")).toBe(false);
  });

  it("takes the file down when the database refuses", async () => {
    const fake = open({ rpc: { add_certificate: new Error("refused") } });
    await page();
    await fake.user.click(
      screen.getByRole("button", { name: "Voeg je eerste certificaat toe" }),
    );
    const dialog = await screen.findByRole("dialog");
    await pickOption(fake.user, 
      within(dialog).getByLabelText("Soort"),
      "VCA Basis",
    );
    await fake.user.click(
      within(dialog).getByLabelText("Dit certificaat verloopt niet"),
    );
    fireEvent.change(
      within(dialog).getByLabelText("Kies een bestand of maak een foto"),
      { target: { files: [pdf()] } },
    );
    await fake.user.click(
      within(dialog).getByRole("button", { name: "Certificaat toevoegen" }),
    );
    expect(
      await within(dialog).findByText(
        "Dat is niet gelukt. Probeer het opnieuw.",
      ),
    ).toBeTruthy();
    const up = fake.files.find((f) => f.action === "upload")!;
    expect(fake.files.find((f) => f.action === "remove")?.path).toBe(up.path);
  });

  it("renews: the new one comes in and names the old one, and deleting removes the file", async () => {
    const fake = open({
      certificates: [certificate("c1", "vca_basic", day(5))],
    });
    await page();
    const row = document.querySelector("[data-group=safety]") as HTMLElement;
    await fake.user.click(within(row).getByRole("button", { name: "Meer" }));
    await fake.user.click(screen.getByRole("menuitem", { name: "Vernieuwen" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Certificaat vernieuwen",
    });
    expect(
      within(dialog).getByText(
        "Het nieuwe komt erbij. Het oude gaat naar je archief.",
      ),
    ).toBeTruthy();
    fireEvent.change(within(dialog).getByLabelText("Vervaldatum"), {
      target: { value: day(1800) },
    });
    fireEvent.change(
      within(dialog).getByLabelText("Kies een bestand of maak een foto"),
      { target: { files: [pdf()] } },
    );
    await fake.user.click(
      within(dialog).getByRole("button", { name: "Certificaat toevoegen" }),
    );
    await screen.findByText("Het certificaat staat in je paspoort.");
    expect(
      fake.calls.find((c) => c.name === "add_certificate")!.args,
    ).toMatchObject({ p_type: "vca_basic", p_replaces: "c1" });

    await fake.user.click(within(row).getByRole("button", { name: "Meer" }));
    await fake.user.click(
      screen.getByRole("menuitem", { name: "Verwijderen" }),
    );
    const confirm = await screen.findByRole("dialog", {
      name: "Certificaat verwijderen",
    });
    await fake.user.click(
      within(confirm).getByRole("button", { name: "Verwijderen" }),
    );
    await screen.findByText("Het certificaat is verwijderd.");
    expect(
      fake.calls.find((c) => c.name === "delete_certificate")!.args,
    ).toEqual({ p_id: "c1" });
    expect(fake.files.find((f) => f.action === "remove")).toEqual({
      bucket: "certificates",
      action: "remove",
      path: "u1/c1",
    });
  });

  it("a colleague or an employee sees only the head and the certificates", async () => {
    open({
      kind: "company",
      role: "employee",
      certificates: [certificate("c1", "vca_basic", day(400))],
    });
    expect((await page()).textContent).toBe("Je paspoort is compleet.");
    expect(
      screen.getByText(
        "Hier staan je certificaten. De intake, verzekeringen en voorwaarden horen bij een onderneming en staan er voor jou niet.",
      ),
    ).toBeTruthy();
    expect(document.querySelector("[data-block=business]")).toBeNull();
    expect(document.querySelector("[data-block=insurances]")).toBeNull();
    expect(document.querySelector("[data-block=sharing]")).toBeNull();
    expect(document.querySelector("[data-block=terms]")).toBeNull();
    // He has no job of his own, so no Terugblik (F1 10).
    expect(document.querySelector("[data-block=lookback]")).toBeNull();
  });

  it("an employee shares his passport with his own company only when he turns it on", async () => {
    const fake = open({
      kind: "company",
      role: "employee",
      rpc: {
        my_employers: [
          {
            orgId: "a",
            orgName: "Podium Noord",
            shares: false,
            changedAt: null,
          },
        ],
        set_employer_passport_sharing: "ok",
      },
    });
    const block = await waitFor(() => {
      const found = document.querySelector("[data-block=employer-sharing]");
      if (!found) throw new Error("not yet");
      return found as HTMLElement;
    });
    expect(
      within(block).getByText("Podium Noord ziet je certificaten niet."),
    ).toBeTruthy();
    await userEvent
      .setup()
      .click(
        within(block).getByRole("switch", { name: "Delen met Podium Noord" }),
      );
    await waitFor(() =>
      expect(
        fake.calls.find((c) => c.name === "set_employer_passport_sharing")
          ?.args,
      ).toEqual({ p_org: "a", p_share: true }),
    );
  });

  it("shows no switch for a business without an employer", async () => {
    open({ rpc: { my_employers: [] } });
    await page();
    expect(document.querySelector("[data-block=employer-sharing]")).toBeNull();
  });

  it("adds an insurance into the folder of the company, with the amount in cents", async () => {
    const fake = open({
      certificates: [certificate("c1", "vca_basic", day(400))],
    });
    await page();
    // Verzekering toevoegen stands in the head of the Verzekeringen card.
    await fake.user.click(
      within(
        document
          .querySelector("[data-block=insurances]")!
          .closest("[data-card]") as HTMLElement,
      ).getByRole("button", { name: "Verzekering toevoegen" }),
    );
    const dialog = await screen.findByRole("dialog");
    await fake.user.type(
      within(dialog).getByLabelText("Soort"),
      "Aansprakelijkheid",
    );
    await fake.user.type(
      within(dialog).getByLabelText(/Verzekerd bedrag/),
      "2500000",
    );
    fireEvent.change(
      within(dialog).getByLabelText("Kies een bestand of maak een foto"),
      { target: { files: [pdf()] } },
    );
    await fake.user.click(
      within(dialog).getByRole("button", { name: "Verzekering toevoegen" }),
    );
    await screen.findByText("De verzekering staat in je paspoort.");
    const upload = fake.files.find((f) => f.action === "upload")!;
    expect(upload).toMatchObject({ bucket: "insurances" });
    expect(upload.path).toMatch(/^z1\//);
    expect(
      fake.calls.find((c) => c.name === "add_insurance")!.args,
    ).toMatchObject({
      p_org: "z1",
      p_kind: "Aansprakelijkheid",
      p_amount_cents: 250000000,
      p_file_path: upload.path,
    });
  });
});

describe("the start of a sole trader", () => {
  it("is the passport now that F1 is built", async () => {
    const { startOf } = await import("~/app/navigation");
    expect(startOf({ kind: "sole_trader" })).toBe("passport");
    expect(startOf({ kind: "company" })).toBe("start");
    await waitFor(() => expect(true).toBe(true));
  });
});

describe("F1 Terugblik (P.16)", () => {
  const item = (bookingId: string, received: boolean) => ({
    bookingId,
    side: "worker",
    projectName: bookingId === "b1" ? "Festival Noord" : "Winterfeest",
    otherName: "Podium Noord",
    lastDay: "2026-12-10",
    received,
  });

  it("shows what clients said in words, with the client, the project and the date", async () => {
    open({
      rpc: { my_reviews: [item("b1", true), item("b2", false)] },
      reviews: [
        {
          booking_id: "b1",
          side: "hiring_org",
          note: "Netjes gewerkt.",
          review_answers: [
            { part: "times", choice: "could_be_better" },
            { part: "result", choice: "good" },
          ],
        },
      ],
    });
    const row = await screen.findByText(
      "Podium Noord, Festival Noord, 10-12-2026",
    );
    const block = row.closest("[data-block='lookback']") as HTMLElement;
    expect(within(block).queryByText(/Winterfeest/)).toBeNull();
    const answers = block.querySelector("[data-review-answers]") as HTMLElement;
    // The parts in their fixed order, the choices as words: no number, no colour, no star.
    expect(
      [...answers.querySelectorAll("dt")].map((e) => e.textContent),
    ).toEqual(["Het resultaat", "De tijden", "Toelichting"]);
    expect(within(answers).getByText("Goed")).toBeTruthy();
    expect(within(answers).getByText("Kon beter")).toBeTruthy();
    expect(answers.textContent).not.toMatch(/\d|★/);
    expect(answers.innerHTML).not.toMatch(/success|warning|green|orange/);
    expect(
      screen.getByRole("link", { name: "Naar Terugblik" }).getAttribute("href"),
    ).toBe("/terugblik");
  });

  it("says when there is nothing to read yet", async () => {
    open();
    expect(
      await screen.findByText(/^Nog niets te lezen\. Na een klus/),
    ).toBeTruthy();
  });

  it("the switch Toon op mijn paspoort writes profiles.show_reviews, all or nothing", async () => {
    const { user, writes } = open();
    const toggle = await screen.findByRole("switch", {
      name: "Toon op mijn paspoort",
    });
    expect(
      screen.getByText(/^Geen opdrachtgever ziet dit op je paspoort/),
    ).toBeTruthy();
    await user.click(toggle);
    await waitFor(() =>
      expect(writes.find((w) => w.table === "profiles")).toEqual({
        table: "profiles",
        action: "update",
        rows: { show_reviews: true },
      }),
    );
    expect(
      await screen.findByText(
        "Wat opdrachtgevers over je werk zeiden, staat nu op je paspoort.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(/^Een opdrachtgever met wie je je paspoort deelt, ziet/),
    ).toBeTruthy();
  });

  it("turning it off says so at once", async () => {
    const { user, writes } = open({ showReviews: true });
    await user.click(
      await screen.findByRole("switch", { name: "Toon op mijn paspoort" }),
    );
    await waitFor(() =>
      expect(writes.find((w) => w.table === "profiles")?.rows).toEqual({
        show_reviews: false,
      }),
    );
    expect(
      await screen.findByText(
        "Wat opdrachtgevers over je werk zeiden, staat niet meer op je paspoort.",
      ),
    ).toBeTruthy();
  });
});
