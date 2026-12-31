// The main flow of Planning PL-1 as one test in three browsers (step P.22, ARCHITECTUUR 3.129). The planner makes a
// project with a role and a shift for two people; in Inplannen he plans a medewerker of his own on it and invites a
// zzp'er from his network for it, with terms; the zzp'er accepts his shift; the planner sees every place filled and
// confirms the planning. The check of the BOUWPLAN: from the days to a confirmed planning without leaving the
// project, and the shift in the agenda of whoever stands on it, as confirmed.
//
// The zzp'er and the medewerker are made beforehand (e2e/support/accounts.ts): making an account in the flow is
// what the main flow KE-3 already tests, and inviting a medewerker happens on Eigen personeel, outside the project.
// The dossier of the zzp'er (KE-3 from step 9) is left to the main flow too.
import { expect, type Page, test } from "@playwright/test";
import { href } from "../src/core/routing/paths.ts";
import { type Account, connect, createMember, createPlanner, createWorker, giveRole, type Planner, runMark } from "./support/accounts.ts";
import { removeFiles, runFolders } from "./support/cleanup.ts";
import {
  addRole,
  completeDossier,
  createProject,
  dayFromToday,
  fillIntake,
  freshContext,
  lockAndSign,
  logIn,
  mailSince,
  openStep,
  roleName,
  route,
} from "./support/flow.ts";
import { linkIn, waitForMail } from "./support/mailbox.ts";
import { t } from "./support/texts.ts";

const shiftName = "Opbouw";
const hourlyRate = "60";

test.describe.configure({ mode: "serial" });

let run: string;
let planner: Planner;
let zzp: Account & { userId: string; orgId: string };
let member: Account & { userId: string; memberId: string };

test.beforeAll(async () => {
  run = runMark();
  planner = await createPlanner(run);
  zzp = await createWorker(run);
  await connect(planner, zzp);
  member = await createMember(run, planner);
});

test.afterAll(async () => {
  if (run) await removeFiles(await runFolders(run));
});

/** Opens the day of the shift in Inplannen (Per dag), where its places stand. */
async function openDay(page: Page): Promise<void> {
  // A day is an accordion (details and summary): open it only when it is shut.
  const day = page
    .locator("details")
    .filter({ has: page.locator("summary [data-day]") })
    .first();
  if ((await day.getAttribute("open")) === null) await day.locator("summary").click();
  await expect(day.locator("[data-shift]").first()).toBeVisible();
}

/** Per persoon in Inplannen lists whoever stands on the project; back to Per dag afterwards. */
async function onProject(page: Page, name: string): Promise<void> {
  await page.getByRole("tab", { name: t("team:view.person"), exact: true }).click();
  await expect(page.locator("[data-team-people]").getByText(name).first()).toBeVisible();
  await page.getByRole("tab", { name: t("team:view.day"), exact: true }).click();
}

/** The agenda (G1) of whoever stands on the shift: his shift on its day, as confirmed. Steps on to its month. */
async function shiftInAgenda(page: Page, projectName: string): Promise<void> {
  // The shifts of a month come in their own answer. Stepping on before it is in passes the month of the shift.
  const shiftsIn = () => page.waitForResponse((r) => r.url().includes("/rpc/my_shifts") && r.request().method() === "POST" && r.ok());
  const first = shiftsIn();
  await page.goto(href("agenda"));
  await expect(page).toHaveURL(route("agenda"));
  await first;
  // A shift chip reads its start and the project (agenda.item.shift.short).
  const chip = page.locator("[data-agenda-item='shift']").filter({ hasText: projectName });
  const here = () =>
    chip
      .first()
      .waitFor({ timeout: 1_000 })
      .then(
        () => true,
        () => false,
      );
  for (let step = 0; step < 3 && !(await here()); step += 1) {
    const next = shiftsIn();
    await page.getByRole("button", { name: t("agenda:next"), exact: true }).click();
    await next;
  }
  await expect(chip.first()).toBeVisible();
  await expect(chip.first()).toHaveAttribute("data-confirmed", "true");
}

test("de hoofdflow van Planning: van de dagen tot een bevestigde planning, en de shift in de agenda", async ({ page, browser }) => {
  const projectName = `E2E planning ${run}`;
  const startsOn = dayFromToday(21);
  const endsOn = dayFromToday(22);
  let projectId = "";
  let jobPath = "";
  // Every address the planner comes to once the project exists: they all belong to the project (PL-1).
  const visited: string[] = [];
  const worker = await freshContext(browser);
  const zzpPage = await worker.newPage();

  await test.step("A: de planner maakt het project met een rol en de elf vragen", async () => {
    await logIn(page, planner, "start");
    projectId = await createProject(page, projectName, startsOn, endsOn);
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) visited.push(new URL(frame.url()).pathname);
    });
    await addRole(page);
    // The medewerker has this role on Eigen personeel (J6), so he can stand on its places.
    await giveRole(planner.orgId, member.memberId, roleName);
  });

  await test.step("A: de planner zet in Opzet een shift met twee plekken (J1)", async () => {
    await openStep(page, "setup", "projectRoles");
    await page
      .getByRole("button", { name: t("days:shift.add"), exact: true })
      .first()
      .click();
    const form = page.getByRole("dialog");
    await expect(form).toBeVisible();
    await form.getByLabel(t("days:shift.name"), { exact: true }).fill(shiftName);
    await form.getByLabel(t("days:shift.start"), { exact: true }).fill("09:00");
    await form.getByLabel(t("days:shift.end"), { exact: true }).fill("17:00");
    await form.getByLabel(t("days:shift.role.count", { role: roleName }), { exact: true }).fill("2");
    await form.locator('input[name^="day-"]').first().check();
    await form.getByRole("button", { name: t("days:shift.add"), exact: true }).click();
    await expect(form).toBeHidden();
    await expect(page.getByText(t("days:shift.add.done_one"))).toBeVisible();
  });

  await test.step("A: in Inplannen plant de planner de medewerker meteen in (J2, PL-5)", async () => {
    await openStep(page, "team", "projectTeam");
    await openDay(page);
    await page
      .getByRole("button", { name: t("team:place.choose"), exact: true })
      .first()
      .click();
    const who = page.getByRole("dialog");
    await who.getByRole("tab", { name: t("team:who.tab.staff"), exact: true }).click();
    const row = who.getByRole("listitem").filter({ hasText: member.lastName });
    await row.getByRole("button", { name: t("team:who.staff.choose"), exact: true }).click();
    await onProject(page, member.lastName);
  });

  await test.step("A: hij nodigt de zzp'er uit zijn netwerk uit voor de andere plek, met afspraken", async () => {
    await openDay(page);
    await page
      .getByRole("button", { name: t("team:place.choose"), exact: true })
      .first()
      .click();
    const who = page.getByRole("dialog");
    await who.getByRole("tab", { name: t("team:who.tab.network"), exact: true }).click();
    const row = who.getByRole("listitem").filter({ hasText: zzp.lastName });
    await row.getByRole("button", { name: t("team:who.network.choose"), exact: true }).click();

    // Persoon inhuren as a panel over Inplannen, with the chosen shift (E6, ARCHITECTUUR 3.100).
    const hire = page.getByRole("dialog");
    await expect(hire.getByRole("heading", { name: t("hire:title") })).toBeVisible();
    await hire.getByRole("radio", { name: t("terms:rate.unit.hour"), exact: true }).check();
    await hire.getByLabel(t("terms:rate.amount"), { exact: true }).fill(hourlyRate);
    const since = mailSince();
    await hire.getByRole("button", { name: t("hire:send.submit"), exact: true }).click();
    await expect(hire).toBeHidden();
    await expect(page).toHaveURL(route("projectTeam"));
    await onProject(page, zzp.lastName);

    const mail = await waitForMail(zzp.email, "job.inviteShifts", since);
    jobPath = linkIn(mail, "/klus/");
  });

  await test.step("B: de zzp'er accepteert zijn shift (F4)", async () => {
    await logIn(zzpPage, zzp);
    await zzpPage.goto(jobPath);
    await expect(zzpPage).toHaveURL(route("job"));
    await expect(zzpPage.locator("[data-shift]").filter({ hasText: shiftName })).toBeVisible();
    await zzpPage.getByRole("button", { name: t("job:accept"), exact: true }).click();
    await expect(zzpPage.getByRole("heading", { name: t("job:todo.title"), exact: true })).toBeVisible();
  });

  await test.step("B: de zzp'er vult zijn intake in", async () => {
    await zzpPage
      .getByRole("listitem")
      .filter({ hasText: t("job:todo.intake") })
      .getByRole("link", { name: t("job:todo.fill"), exact: true })
      .click();
    await fillIntake(zzpPage);
  });

  await test.step("A: Inplannen wijst naar Dossiers, waar hij het dossier van de zzp'er afrondt (P.24)", async () => {
    await page.reload();
    await expect(page.getByText(t("team:overview.allFilled"), { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: t("team:plan.confirm.action"), exact: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: t("team:confirm"), exact: true })).toHaveCount(0);
    await completeDossier(page, projectId, zzp);
  });

  await test.step("A: de planner bevestigt de planning in Dossiers; de zzp'er is nog niet rond (3.139)", async () => {
    // A new project is an option (O.42): first the client confirms.
    await page
      .getByRole("button", { name: t("project:stand.confirm"), exact: true })
      .first()
      .click();
    await page
      .getByRole("button", { name: t("team:confirm"), exact: true })
      .first()
      .click();
    const dialog = page.getByRole("dialog", { name: t("team:confirm.title") });
    await dialog.getByRole("button", { name: t("team:confirm.confirm"), exact: true }).click();
    await expect(page.getByText(t("team:confirm.done.waiting_one", { count: 1 }), { exact: true })).toBeVisible();
    await expect(page.getByText(new RegExp(t("team:confirmed").replace("{date}", ".+")))).toBeVisible();
  });

  await test.step("A en B: het dossier wordt vastgelegd en getekend; de laatste handtekening bevestigt hem", async () => {
    await lockAndSign(page, browser, projectId, zzp, run);
  });

  await test.step("A: de planner heeft het project niet verlaten", async () => {
    expect(visited.length).toBeGreaterThan(0);
    // Afronden (E7) is the page of the dossier itself, opened from Dossiers and back there.
    // Afronden (E7) and the dossier (E8) are the pages of the dossier itself, opened from Dossiers and back there.
    const outside = visited.filter((path) => !path.startsWith(href("project", { id: projectId })) && !/^\/dossiers\/[^/]+(\/afronden)?$/.test(path));
    expect(outside).toEqual([]);
  });

  await test.step("B: de zzp'er ziet zijn shift bevestigd in zijn agenda (G1)", async () => {
    await shiftInAgenda(zzpPage, projectName);
  });

  await test.step("C: de medewerker ziet zijn shift bevestigd in zijn agenda (G1)", async () => {
    const staff = await freshContext(browser);
    try {
      const staffPage = await staff.newPage();
      await logIn(staffPage, member);
      await shiftInAgenda(staffPage, projectName);
    } finally {
      await staff.close();
    }
  });

  await worker.close();
});
