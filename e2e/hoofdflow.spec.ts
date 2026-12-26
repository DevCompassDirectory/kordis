// The main flow KE-3 as one test in two browsers (step 2.19, ARCHITECTUUR 3.81). The planner makes a project
// with a role and its eleven questions and hires a new zzp'er with terms; the zzp'er opens the link, makes an
// account, accepts and fills in his intake; the planner completes, sees the outcome and locks with his own
// signature; the zzp'er signs through the link in the mail, without logging in. The check of the BOUWPLAN:
// the person stands on Compleet and the confirmation has two signatures.
//
// Every button, label and heading is found by its text from src/core/i18n/locales/nl, through t(). The
// questions of the checklist and of the intake come from the database: those answers are chosen by their
// place in the list (a, b, c), never by their Dutch label.
import { expect, type Locator, type Page, test } from "@playwright/test";
import { href, paths } from "../src/core/routing/paths.ts";
import { account, type Account, createPlanner, type Planner, runMark } from "./support/accounts.ts";
import { removeFiles, runFolders } from "./support/cleanup.ts";
import {
  addRole,
  chooseSaved,
  createProject,
  dayFromToday,
  freshContext,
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

// Question 12 and 13, about him as an entrepreneur, as his intake says.
const personAnswers = [0, 0] as const;
// The intake (F2) by the key of the question: the place of the answer, or the year for a year.
const intakeAnswers: Record<string, number> = {
  kvk_since: 2018,
  client_count: 2,
  largest_client_share: 0,
  acquisition: 0,
  declines_work: 0,
  own_equipment: 0,
  liability_insurance: 0,
  own_terms: 1,
  tax_treatment: 0,
  subcontracts: 1,
};

const hourlyRate = "65";
/** A number of eight digits that the KvK never gives out. */
const kvkNumber = "00000000";

/** The text of a key with the values the test knows filled in, the rest as a wildcard. */
function textWith(key: string, values: Record<string, string | number>): RegExp {
  const parts = t(key, values).split(/\{\w+\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(parts.join(".+"));
}

/**
 * The row of a person in Inhuur (J2) or in Dossiers (E4.1): in the list of people, not in Wat op je wacht. The
 * list of a group holds his row, so the item without a list inside.
 */
function personRow(page: Page, person: Account): Locator {
  // In Dossiers the card Mensen en hun dossier, not Wat op je wacht above it.
  const list = page.locator("[data-team-people]").or(page.getByRole("region", { name: t("project:section.people") }));
  return list.getByRole("listitem").filter({ hasText: person.lastName }).filter({ hasNot: page.getByRole("listitem") });
}

test.describe.configure({ mode: "serial" });

let run: string;
let planner: Planner;
let zzp: Account;

test.beforeAll(async () => {
  run = runMark();
  planner = await createPlanner(run);
  zzp = account(run, "zzp", "Sven", `Zzp ${run}`);
});

// The files of this run go right away; the sealed rows with supabase/admin/e2e-opruimen.sql (ARCHITECTUUR 3.81).
test.afterAll(async () => {
  if (run) await removeFiles(await runFolders(run));
});

test("de hoofdflow: van project tot twee handtekeningen", async ({ page, browser }) => {
  const projectName = `E2E project ${run}`;
  const startsOn = dayFromToday(28);
  const endsOn = dayFromToday(30);
  let projectId = "";
  let jobPath = "";
  let jobUrl = "";
  let signPath = "";
  const worker = await freshContext(browser);
  const zzpPage = await worker.newPage();

  await test.step("A: de planner logt in en komt op het startpunt", async () => {
    await logIn(page, planner, "start");
  });

  await test.step("A: de planner maakt het project aan", async () => {
    projectId = await createProject(page, projectName, startsOn, endsOn);
  });

  await test.step("A: de planner zet een rol op het project en beantwoordt de elf vragen", async () => {
    await addRole(page);
  });

  await test.step("A: de planner huurt de zzp'er in op zijn e-mailadres, met afspraken", async () => {
    // The project has roles and no shifts: Inhuur, and there Persoon inhuren zonder shifts (E4 4, J2 3).
    await openStep(page, "team", "projectTeam");
    await page.getByRole("link", { name: t("team:hireWithoutShifts"), exact: true }).first().click();
    await expect(page).toHaveURL(route("projectHire"));
    await expect(page.getByRole("heading", { name: t("hire:title"), exact: true })).toBeVisible();

    await page.getByLabel(t("hire:who.search")).fill(zzp.email);
    await page.getByRole("button", { name: t("hire:who.new", { email: zzp.email }) }).click();
    await page.getByLabel(t("hire:who.name")).fill(fullName(zzp));

    // Choosing the role fills in its days.
    await page.getByRole("checkbox", { name: roleName }).check();
    await expect(page.getByLabel(t("hire:days.from"), { exact: true })).toHaveValue(startsOn);

    await page.getByRole("radio", { name: t("terms:rate.unit.hour"), exact: true }).check();
    await page.getByLabel(t("terms:rate.amount"), { exact: true }).fill(hourlyRate);

    const since = mailSince();
    await page.getByRole("button", { name: t("hire:send.submit"), exact: true }).click();
    await expect(page).toHaveURL(route("projectTeam"));
    await expect(personRow(page, zzp)).toBeVisible();

    const mail = await waitForMail(zzp.email, "job.invite", since);
    jobPath = linkIn(mail, "/klus/");
  });

  await test.step("B: de zzp'er opent de uitnodiging en maakt een account", async () => {
    await zzpPage.goto(jobPath);
    await expect(zzpPage).toHaveURL(route("linkJob"));
    await zzpPage.getByRole("button", { name: t("job:register"), exact: true }).click();

    await expect(zzpPage).toHaveURL(route("registerForm"));
    await expect(zzpPage.getByRole("heading", { name: t("auth:register.title.worker") })).toBeVisible();
    // The address of the invitation stands filled in and cannot change (C3 3).
    await expect(zzpPage.getByLabel(t("auth:register.email"), { exact: true })).toHaveValue(zzp.email);
    await zzpPage.getByLabel(t("auth:register.firstName"), { exact: true }).fill(zzp.firstName);
    await zzpPage.getByLabel(t("auth:register.lastName"), { exact: true }).fill(zzp.lastName);
    await zzpPage.getByLabel(t("auth:register.password"), { exact: true }).fill(zzp.password);
    await zzpPage.getByLabel(t("auth:register.orgName.worker"), { exact: true }).fill(`${fullName(zzp)} Rigging`);
    await zzpPage.getByLabel(t("auth:register.number.kvk"), { exact: true }).fill(kvkNumber);
    await zzpPage.getByRole("checkbox", { name: t("auth:register.accept.terms") }).check();

    const since = mailSince();
    await zzpPage.getByRole("button", { name: t("auth:register.submit"), exact: true }).click();
    await expect(zzpPage).toHaveURL(route("confirmEmail"));

    // register-account sends the confirmation itself; its link goes to C4 in the app, with token_hash.
    const mail = await waitForMail(zzp.email, "auth.confirm", since);
    await zzpPage.goto(linkIn(mail, paths.confirmEmail.path));
    await expect(zzpPage.getByText(t("auth:confirm.done"), { exact: true })).toBeVisible();
    // Confirmed and logged in: on to his start, the passport.
    await expect(zzpPage).toHaveURL(route("passport"));
  });

  await test.step("B: de zzp'er accepteert de klus", async () => {
    // Logged in as the person the job is for, the link leads to the job in the app (F4).
    await zzpPage.goto(jobPath);
    await expect(zzpPage).toHaveURL(route("job"));
    jobUrl = new URL(zzpPage.url()).pathname;
    await zzpPage.getByRole("button", { name: t("job:accept"), exact: true }).click();
    await expect(zzpPage.getByRole("heading", { name: t("job:todo.title"), exact: true })).toBeVisible();
  });

  await test.step("B: de zzp'er vult de ondernemers-intake in", async () => {
    await zzpPage.getByRole("listitem").filter({ hasText: t("job:todo.intake") }).getByRole("link", { name: t("job:todo.fill"), exact: true }).click();
    await expect(zzpPage).toHaveURL(route("intake"));
    await expect(zzpPage.getByRole("button", { name: t("intake:submit"), exact: true })).toBeVisible();

    // The questions come from the current version in the database: each by its key, its answer by its place.
    const questions = zzpPage.locator("form[data-form='intake'] [data-question]");
    const count = await questions.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      const question = questions.nth(index);
      const answer = intakeAnswers[(await question.getAttribute("data-question")) ?? ""] ?? 0;
      const year = question.getByLabel(t("intake:year.label"), { exact: true });
      const radios = question.getByRole("radio");
      if ((await year.count()) > 0) {
        await year.fill(String(answer));
      } else if ((await radios.count()) > 0) {
        await chooseSaved(radios.nth(answer));
      } else {
        await question.getByRole("checkbox").nth(answer).check();
      }
    }

    await zzpPage.getByRole("button", { name: t("intake:submit"), exact: true }).click();
    await zzpPage.getByRole("dialog").getByRole("button", { name: t("intake:submit"), exact: true }).click();
    await expect(zzpPage).toHaveURL(route("passport"));

    // Nothing is asked of him any more: the planner can complete.
    await zzpPage.goto(jobUrl);
    await expect(zzpPage.getByText(t("job:todo.none"), { exact: true })).toBeVisible();
  });

  await test.step("A: de planner rondt het dossier af en bekijkt de uitkomst", async () => {
    await page.goto(href("projectDossiers", { id: projectId }));
    const row = personRow(page, zzp);
    await expect(row.getByText(t("status:step.you_complete"), { exact: true })).toBeVisible();
    await row.getByRole("button", { name: t("status:step.action.you_complete"), exact: true }).click();
    await expect(page).toHaveURL(route("dossierComplete"));
    await expect(page.getByRole("heading", { name: tPattern("complete:title"), level: 1 })).toBeVisible();

    // Step 1: the answers of the role to read, with the facts of his agreement at 7, 8 and 9 (P.11a). One
    // button confirms them for him, under the planner's name; then step 1 folds.
    const step1 = page.locator("section").filter({ has: page.getByRole("heading", { name: t("complete:step1"), exact: true }) });
    await expect(step1.locator("[data-row]")).toHaveCount(roleAnswers.length);
    await expect(step1.getByText(tPattern("complete:facts.row")).first()).toBeVisible();
    await step1.getByRole("button", { name: tPattern("complete:allRead") }).click();
    await expect(step1.getByText(tPattern("complete:allRead.done"))).toBeVisible();
    await expect(page.getByText(t("complete:progress", { done: roleAnswers.length, total: roleAnswers.length + personAnswers.length }), { exact: true }).first()).toBeVisible();

    // Step 2: the two questions about him as an entrepreneur, one after the other, with his intake.
    const total = roleAnswers.length + personAnswers.length;
    const step2 = page.locator("section").filter({ has: page.getByRole("heading", { name: tPattern("complete:step2") }) });
    for (const [index, choice] of personAnswers.entries()) {
      const number = roleAnswers.length + index + 1;
      await expect(step2.getByText(t("question:progress", { number, total }), { exact: true })).toBeVisible();
      await chooseSaved(step2.getByRole("radiogroup").getByRole("radio").nth(choice));
    }
    // All thirteen confirmed: each says so, and the outcome can be seen.
    await expect(step2.getByText(t("complete:confirmed"), { exact: true })).toHaveCount(personAnswers.length);
    await expect(page.getByRole("button", { name: t("complete:outcome"), exact: true })).toBeEnabled();

    await page.getByRole("button", { name: t("complete:outcome"), exact: true }).click();
    await expect(page).toHaveURL(route("projectDossiers"));
    await expect(page.getByText(t("complete:done"), { exact: true })).toBeVisible();
    await personRow(page, zzp).getByRole("button", { name: t("status:step.action.you_lock"), exact: true }).click();
    await expect(page).toHaveURL(route("dossier"));
    await expect(page.getByRole("heading", { name: tPattern("dossier:title"), level: 1 })).toBeVisible();
  });

  await test.step("A: de planner legt het dossier vast en tekent zelf", async () => {
    const lock = page.getByRole("button", { name: t("dossier:lock"), exact: true });
    await expect(lock).toBeVisible();
    const outcomes = ["independent", "attention", "doubt"].map((key) => t(`status:outcome.${key}`));
    await expect(page.getByText(new RegExp(`^(${outcomes.join("|")})$`)).first()).toBeVisible();

    // At Twijfel there is first a decision: go on anyway, with the reason (E8 3.6).
    if (await page.getByRole("heading", { name: t("dossier:doubt.title"), exact: true }).isVisible()) {
      await page.getByRole("radio", { name: t("dossier:doubt.proceed") }).check();
      await page.getByLabel(t("dossier:doubt.motivation"), { exact: true }).fill(`Doorgaan in de test ${run}: de werkwijze is besproken.`);
      await page.getByRole("button", { name: t("dossier:doubt.save"), exact: true }).click();
      await expect(page.getByText(t("dossier:doubt.decided"), { exact: true })).toBeVisible();
    }

    await lock.click();
    const dialog = page.getByRole("dialog", { name: t("dossier:lock.title") });
    await expect(dialog).toBeVisible();
    const since = mailSince();
    await dialog.getByRole("button", { name: t("dossier:lock"), exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(tPattern("dossier:locked.waiting"))).toBeVisible();
    // His own signature is set while locking: one of the two already stands.
    await expect(page.getByText(textWith("dossier:documents.signed", { name: fullName(planner) }))).toBeVisible();

    const mail = await waitForMail(zzp.email, "sign.requestLocked", since);
    signPath = linkIn(mail, "/ondertekenen/");
  });

  await test.step("B: de zzp'er tekent via de link in de mail, zonder in te loggen", async () => {
    // A browser without a session: the link alone is enough (D3).
    const signer = await freshContext(browser);
    try {
      const signPage = await signer.newPage();
      await signPage.goto(signPath);
      await expect(signPage).toHaveURL(route("linkSign"));
      await expect(signPage.getByRole("heading", { name: tPattern("sign:title"), level: 1 })).toBeVisible();
      await expect(signPage.getByLabel(t("sign:name"), { exact: true })).not.toHaveValue("");
      // Past the end of the text, so the form knows he read it.
      await signPage.getByRole("heading", { name: t("sign:others.title"), exact: true }).scrollIntoViewIfNeeded();
      await signPage.getByRole("checkbox", { name: t("sign:agree") }).check();
      const submit = signPage.getByRole("button", { name: t("sign:submit"), exact: true });
      const done = signPage.getByText(t("sign:done.title"), { exact: true });
      const unread = signPage.getByText(t("sign:unread"), { exact: true });
      await submit.click();
      await expect(done.or(unread)).toBeVisible();
      // The form asks once whether he read it when the end of the text was not seen; the second click signs.
      if (await unread.isVisible()) await submit.click();
      await expect(done).toBeVisible();
    } finally {
      await signer.close();
    }
  });

  await test.step("A: de persoon staat op Compleet, met twee handtekeningen", async () => {
    await page.goto(href("projectDossiers", { id: projectId }));
    const row = personRow(page, zzp);
    await expect(row.getByText(t("status:step.complete"), { exact: true })).toBeVisible();
    await row.getByRole("button", { name: t("status:step.action.complete"), exact: true }).click();
    await expect(page).toHaveURL(route("dossier"));
    // Since D.7 the dossier no longer says it is complete in a line: nobody is waited for any more (ARCHITECTUUR 3.129).
    await expect(page.getByText(tPattern("dossier:locked.waiting"))).toHaveCount(0);
    await expect(page.getByText(tPattern("dossier:documents.signed"))).toHaveCount(2);
    await expect(page.getByText(textWith("dossier:documents.signed", { name: fullName(planner) }))).toBeVisible();
    await expect(page.getByText(textWith("dossier:documents.signed", { name: fullName(zzp) }))).toBeVisible();
  });

  await worker.close();
});
