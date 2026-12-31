// Iemand meenemen met shifts (KE-5, step P.23, ARCHITECTUUR 3.130) as one test in three browsers. The planner
// plans a zzp'er A on a shift; A accepts and takes zzp'er B along on that shift; B accepts. The check of the
// BOUWPLAN: B stands on a place in Inplannen of the company, via A, and counts when the planning is confirmed; his
// shift is in his agenda as confirmed; A completes the dossier with B, locks it, and B signs.
//
// The three accounts are made beforehand (e2e/support/accounts.ts). A turned on hiring himself (H4).
import { expect, type Page, test } from "@playwright/test";
import { href } from "../src/core/routing/paths.ts";
import { type Account, connect, createPlanner, createWorker, enableHiring, type Planner, runMark } from "./support/accounts.ts";
import { removeFiles, runFolders } from "./support/cleanup.ts";
import {
  addRole,
  answerRoleQuestions,
  chooseSaved,
  completeDossier,
  createProject,
  dayFromToday,
  fillIntake,
  freshContext,
  lockAndSign,
  fullName,
  logIn,
  mailSince,
  openStep,
  roleAnswers,
  roleName,
  route,
} from "./support/flow.ts";
import { linkIn, waitForMail } from "./support/mailbox.ts";
import { t, tPattern } from "./support/texts.ts";

const shiftName = "Opbouw";

test.describe.configure({ mode: "serial" });

let run: string;
let planner: Planner;
let zzpA: Account & { userId: string; orgId: string };
let zzpB: Account & { userId: string; orgId: string };

test.beforeAll(async () => {
  run = runMark();
  planner = await createPlanner(run);
  zzpA = await createWorker(run, "zzpa", "Anna");
  zzpB = await createWorker(run, "zzpb", "Bram");
  await connect(planner, zzpA);
  await enableHiring(zzpA);
  await connect(zzpA, zzpB);
});

test.afterAll(async () => {
  if (run) await removeFiles(await runFolders(run));
});

async function openDay(page: Page): Promise<void> {
  const day = page.locator("details").filter({ has: page.locator("summary [data-day]") }).first();
  if ((await day.getAttribute("open")) === null) await day.locator("summary").click();
  await expect(day.locator("[data-shift]").first()).toBeVisible();
}

/** The text of a key with the values the test knows filled in, the rest as a wildcard. */
function textWith(key: string, values: Record<string, string | number>): RegExp {
  const parts = t(key, values).split(/\{\w+\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(parts.join(".+"));
}

test("iemand meenemen met shifts: hij staat in Inplannen via de zzp'er, in zijn agenda, en met een dossier", async ({ page, browser }) => {
  const projectName = `E2E keten ${run}`;
  let projectId = "";
  let jobA = "";
  let jobB = "";
  let signPath = "";
  const contextA = await freshContext(browser);
  const contextB = await freshContext(browser);
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  await test.step("bedrijf: project, rol en een shift met twee plekken", async () => {
    await logIn(page, planner, "start");
    projectId = await createProject(page, projectName, dayFromToday(21), dayFromToday(22));
    await addRole(page);
    await openStep(page, "setup", "projectRoles");
    await page.getByRole("button", { name: t("days:shift.add"), exact: true }).first().click();
    const form = page.getByRole("dialog");
    await form.getByLabel(t("days:shift.name"), { exact: true }).fill(shiftName);
    await form.getByLabel(t("days:shift.start"), { exact: true }).fill("09:00");
    await form.getByLabel(t("days:shift.end"), { exact: true }).fill("17:00");
    await form.getByLabel(t("days:shift.role.count", { role: roleName }), { exact: true }).fill("2");
    await form.locator('input[name^="day-"]').first().check();
    await form.getByRole("button", { name: t("days:shift.add"), exact: true }).click();
    await expect(form).toBeHidden();
  });

  await test.step("bedrijf: zzp'er A krijgt de shift, met afspraken", async () => {
    await openStep(page, "team", "projectTeam");
    await openDay(page);
    await page.getByRole("button", { name: t("team:place.choose"), exact: true }).first().click();
    const who = page.getByRole("dialog");
    await who.getByRole("tab", { name: t("team:who.tab.network"), exact: true }).click();
    await who.getByRole("listitem").filter({ hasText: zzpA.lastName }).first()
      .getByRole("button", { name: t("team:who.network.choose"), exact: true }).click();
    const hire = page.getByRole("dialog");
    await hire.getByRole("radio", { name: t("terms:rate.unit.hour"), exact: true }).check();
    await hire.getByLabel(t("terms:rate.amount"), { exact: true }).fill("60");
    const since = mailSince();
    await hire.getByRole("button", { name: t("hire:send.submit"), exact: true }).click();
    await expect(hire).toBeHidden();
    jobA = linkIn(await waitForMail(zzpA.email, "job.inviteShifts", since), "/klus/");
  });

  await test.step("A: accepteert en neemt B mee op zijn shift", async () => {
    await logIn(pageA, zzpA);
    await pageA.goto(jobA);
    await expect(pageA).toHaveURL(route("job"));
    await pageA.getByRole("button", { name: t("job:accept"), exact: true }).click();
    await expect(pageA.getByRole("heading", { name: t("job:todo.title"), exact: true })).toBeVisible();
    await pageA.getByRole("link", { name: t("job:crew.add"), exact: true }).click();
    await expect(pageA).toHaveURL(route("jobCrewHire"));
    await pageA.getByLabel(tPattern("hire:chain.q1.self")).check();
    await pageA.getByLabel(tPattern("hire:chain.q2.own")).check();
    await pageA.getByLabel(t("hire:who.search"), { exact: true }).fill(zzpB.lastName);
    await pageA.getByRole("button", { name: t("team:whoCan.chooseName", { name: fullName(zzpB) }) }).click();
    // His own shift, chosen to start with: B comes in A's role.
    const shifts = pageA.locator("[data-chain-shifts]");
    await expect(shifts).toHaveAttribute("data-chain-shifts", "1");
    await expect(shifts.getByText(shiftName).first()).toBeVisible();
    // His job has a role of his own business, with his own answers (save_booking_draft, 0098).
    await pageA.getByLabel(t("hire:role.new.name"), { exact: true }).fill(`${roleName} van A`);
    await pageA.getByRole("button", { name: t("hire:role.new.add"), exact: true }).click();
    await expect(pageA.getByText(`${roleName} van A`).first()).toBeVisible();
    await pageA.getByRole("radio", { name: t("terms:rate.unit.hour"), exact: true }).check();
    await pageA.getByLabel(t("terms:rate.amount"), { exact: true }).fill("50");
    const since = mailSince();
    await pageA.getByRole("button", { name: t("hire:send.submit"), exact: true }).click();
    await expect(pageA).toHaveURL(route("job"), { timeout: 60_000 });
    jobB = linkIn(await waitForMail(zzpB.email, "job.inviteShifts", since), "/klus/");
  });

  await test.step("B: accepteert zijn shift, zonder andere tijden voor te stellen", async () => {
    await logIn(pageB, zzpB);
    await pageB.goto(jobB);
    await expect(pageB).toHaveURL(route("job"));
    await expect(pageB.locator("[data-shift]").filter({ hasText: shiftName })).toBeVisible();
    await expect(pageB.getByRole("button", { name: t("job:times.propose"), exact: true })).toHaveCount(0);
    await pageB.getByRole("button", { name: t("job:accept"), exact: true }).click();
    await expect(pageB.getByRole("heading", { name: t("job:todo.title"), exact: true })).toBeVisible();
  });

  await test.step("A: vult zijn intake in", async () => {
    await pageA.goto(jobA);
    await pageA.getByRole("listitem").filter({ hasText: t("job:todo.intake") }).getByRole("link", { name: t("job:todo.fill"), exact: true }).click();
    await fillIntake(pageA);
  });

  await test.step("bedrijf: B staat op de plek via A, alle plekken bezet", async () => {
    await page.goto(href("projectTeam", { id: projectId }));
    await openDay(page);
    await expect(page.getByText(t("team:person.via", { name: fullName(zzpA) }), { exact: true })).toBeVisible();
    await expect(page.getByText(t("team:overview.allFilled"), { exact: true })).toBeVisible();
  });

  await test.step("bedrijf: rondt het dossier met A af en bevestigt de planning, B wordt mee bevestigd (P.24)", async () => {
    await completeDossier(page, projectId, zzpA);
    // A new project is an option (O.42): first the client confirms.
    await page.getByRole("button", { name: t("project:stand.confirm"), exact: true }).first().click();
    await page.getByRole("button", { name: t("team:confirm"), exact: true }).first().click();
    const dialog = page.getByRole("dialog", { name: t("team:confirm.title") });
    await dialog.getByRole("button", { name: t("team:confirm.confirm"), exact: true }).click();
    await expect(page.getByText(t("team:confirm.done.waiting_other", { count: 2 }), { exact: true })).toBeVisible({ timeout: 60_000 });
  });

  await test.step("bedrijf en A: het dossier met A wordt vastgelegd en getekend; A en B zijn daarmee bevestigd (3.139)", async () => {
    await lockAndSign(page, browser, projectId, zzpA, run);
  });

  await test.step("B: zijn shift staat bevestigd in zijn agenda", async () => {
    await pageB.goto(href("agenda"));
    const chip = pageB.locator("[data-agenda-item='shift']").filter({ hasText: projectName });
    // The project can be slow: give each month time to load before going on to the next.
    const shown = () => chip.first().waitFor({ timeout: 15_000 }).then(() => true, () => false);
    for (let step = 0; step < 3 && !(await shown()); step += 1) {
      await pageB.getByRole("button", { name: t("agenda:next"), exact: true }).click();
    }
    await expect(chip.first()).toHaveAttribute("data-confirmed", "true");
  });

  await test.step("B: vult zijn intake in", async () => {
    await pageB.goto(jobB);
    await pageB.getByRole("listitem").filter({ hasText: t("job:todo.intake") }).getByRole("link", { name: t("job:todo.fill"), exact: true }).click();
    await fillIntake(pageB);
  });

  await test.step("A: rondt het dossier met B af en legt het vast", async () => {
    // From his own job: Mijn mensen, the dossier with B (F4 9). His own role first, when its questions are open (E11).
    await pageA.goto(jobA);
    await pageA.getByRole("button", { name: t("job:crew.dossier", { name: fullName(zzpB) }) }).click();
    if (await pageA.waitForURL(/\/rol\//, { timeout: 15_000 }).then(() => true, () => false)) {
      await answerRoleQuestions(pageA);
      await pageA.goto(jobA);
      await pageA.getByRole("button", { name: t("job:crew.dossier", { name: fullName(zzpB) }) }).click();
    }
    await expect(pageA).toHaveURL(route("dossierComplete"));
    const dossierId = new URL(pageA.url()).pathname.split("/")[2]!;
    await expect(pageA.getByRole("heading", { name: tPattern("complete:title"), level: 1 })).toBeVisible();
    const step1 = pageA.locator("section").filter({ has: pageA.getByRole("heading", { name: t("complete:step1"), exact: true }) });
    await expect(step1).toBeVisible();
    // His own role is new: its eleven questions may still be open, and he answers them here, one after the other.
    const allRead = step1.getByRole("button", { name: tPattern("complete:allRead") });
    for (let index = 0; index < roleAnswers.length && !(await allRead.isVisible()); index += 1) {
      const group = step1.getByRole("radiogroup").first();
      if (!(await group.isVisible())) break;
      await chooseSaved(group.getByRole("radio").nth(roleAnswers[index]!));
    }
    if (await allRead.isVisible()) {
      await allRead.click();
      await expect(step1.getByText(tPattern("complete:allRead.done"))).toBeVisible();
    }
    const step2 = pageA.locator("section").filter({ has: pageA.getByRole("heading", { name: tPattern("complete:step2") }) });
    // Question 12 and 13, about him as an entrepreneur, one after the other.
    const total = roleAnswers.length + 2;
    for (const number of [total - 1, total]) {
      await expect(step2.getByText(t("question:progress", { number, total }), { exact: true })).toBeVisible();
      await chooseSaved(step2.getByRole("radiogroup").getByRole("radio").first());
    }
    await pageA.getByRole("button", { name: t("complete:outcome"), exact: true }).click();
    // The project is the company's: back to his own job (0099).
    await expect(pageA).toHaveURL(new RegExp(`${jobA.split("/").pop()}$|/klussen/`));

    await pageA.goto(href("dossier", { id: dossierId }));
    if (await pageA.getByRole("heading", { name: t("dossier:doubt.title"), exact: true }).isVisible()) {
      await pageA.getByRole("radio", { name: t("dossier:doubt.proceed") }).check();
      await pageA.getByLabel(t("dossier:doubt.motivation"), { exact: true }).fill(`Doorgaan in de test ${run}: de werkwijze is besproken.`);
      await pageA.getByRole("button", { name: t("dossier:doubt.save"), exact: true }).click();
    }
    await pageA.getByRole("button", { name: t("dossier:lock"), exact: true }).click();
    const dialog = pageA.getByRole("dialog", { name: t("dossier:lock.title") });
    const since = mailSince();
    await dialog.getByRole("button", { name: t("dossier:lock"), exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(pageA.getByText(textWith("dossier:documents.signed", { name: fullName(zzpA) }))).toBeVisible();
    signPath = linkIn(await waitForMail(zzpB.email, "sign.requestLocked", since), "/ondertekenen/");
  });

  await test.step("B: tekent, en het dossier heeft twee handtekeningen", async () => {
    const signer = await freshContext(browser);
    try {
      const signPage = await signer.newPage();
      await signPage.goto(signPath);
      await signPage.getByRole("heading", { name: t("sign:others.title"), exact: true }).scrollIntoViewIfNeeded();
      await signPage.getByRole("checkbox", { name: t("sign:agree") }).check();
      const submit = signPage.getByRole("button", { name: t("sign:submit"), exact: true });
      const done = signPage.getByText(t("sign:done.title"), { exact: true });
      const unread = signPage.getByText(t("sign:unread"), { exact: true });
      await submit.click();
      await expect(done.or(unread)).toBeVisible();
      if (await unread.isVisible()) await submit.click();
      await expect(done).toBeVisible();
    } finally {
      await signer.close();
    }
    await pageA.reload();
    await expect(pageA.getByText(tPattern("dossier:documents.signed"))).toHaveCount(2);
  });

  await contextA.close();
  await contextB.close();
});
