// What the tests in the browser share (steps 2.19 and P.22, ARCHITECTUUR 3.81 and 3.129): the moments and the
// addresses, a second browser, logging in, and the start of a project: making it, and a role with its eleven
// questions. Every button and label is found by its text, through t().
import { type Browser, type BrowserContext, expect, type Locator, type Page, type Request, test } from "@playwright/test";
import { href, paths, type RouteKey } from "../../src/core/routing/paths.ts";
import type { Account } from "./accounts.ts";
import { linkIn, waitForMail } from "./mailbox.ts";
import { t, tPattern } from "./texts.ts";

// The answers to the eleven questions of the role, by place: 0 is a, 1 is b, 2 is c. A rigger who works for
// several clients: his own result and his own tools, the times and the safety rules from the event. Never c,
// so no viewpoint points towards employment and the outcome is Zelfstandig.
export const roleAnswers = [0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0] as const;
export const roleName = "Rigger";

/** The clock of the laptop and that of the database may differ a little; a mail is looked for from a bit earlier. */
const clockSlackMs = 30_000;

/** A day without a time, some days from today, as 2027-01-14. */
export function dayFromToday(days: number): string {
  const day = new Date();
  day.setDate(day.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}

/** The moment to look for mails from: just before an action that sends one. */
export function mailSince(): Date {
  return new Date(Date.now() - clockSlackMs);
}

/** The address of a page from the register as a pattern, with a group per parameter, ignoring the query. */
export function route(key: RouteKey): RegExp {
  const path = paths[key].path
    .split(/(:\w+)/)
    .map((part) => (part.startsWith(":") ? "([^/?#]+)" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("");
  return new RegExp(`${path}/?(?:[?#].*)?$`);
}

export function fullName(person: Account): string {
  return `${person.firstName} ${person.lastName}`;
}

/** A context of its own, with the options of the project: a second person in a second browser. */
export async function freshContext(browser: Browser): Promise<BrowserContext> {
  const use = test.info().project.use;
  return browser.newContext({ baseURL: use.baseURL, locale: use.locale, timezoneId: use.timezoneId });
}

/** A radio button that only turns on once the answer is saved: click, then wait until it is on. */
export async function chooseSaved(radio: Locator): Promise<void> {
  await radio.click();
  await expect(radio).toBeChecked();
}

/**
 * Question 12 or 13 on Afronden (O.62): all of step 2 stands at once, and a choice confirms the question,
 * which then stands as a row with Bevestigd.
 */
export async function answerPersonQuestion(step2: Locator, number: number, choice: number): Promise<void> {
  await step2.locator(`[data-question='${number}']`).getByRole("radio").nth(choice).click();
  await expect(step2.locator(`[data-question='${number}'][data-confirmed]`)).toBeVisible();
}

/** Logs in on C1 and waits for the page the account starts on, or only until he is past the login. */
export async function logIn(page: Page, person: Account, start?: RouteKey): Promise<void> {
  await page.goto(href("login"));
  await page.getByLabel(t("auth:login.email"), { exact: true }).fill(person.email);
  await page.getByLabel(t("auth:login.password"), { exact: true }).fill(person.password);
  await page.getByRole("button", { name: t("auth:login.submit"), exact: true }).click();
  if (start) await expect(page).toHaveURL(route(start));
  else await expect(page).not.toHaveURL(route("login"));
}

/** From the start of the planner: Project aanmaken (E3). Lands on Opzet of the new project; gives its id. */
export async function createProject(page: Page, name: string, startsOn: string, endsOn: string): Promise<string> {
  await page.getByRole("link", { name: t("start:empty.new.1") }).click();
  await expect(page).toHaveURL(route("projectNew"));
  await expect(page.getByRole("heading", { name: t("project:new.title"), level: 1 })).toBeVisible();
  // The form has a second Naam, for the contact on site (O.45): the first one is the name of the project.
  await page.getByLabel(t("project:name"), { exact: true }).first().fill(name);
  await page.getByLabel(t("project:period.from"), { exact: true }).fill(startsOn);
  await page.getByLabel(t("project:period.to"), { exact: true }).fill(endsOn);
  await page.getByRole("button", { name: t("project:new.submit"), exact: true }).click();
  await expect(page).toHaveURL(route("projectRoles"));
  const id = route("projectRoles").exec(new URL(page.url()).pathname)?.[1] ?? "";
  expect(id).not.toBe("");
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
  return id;
}

/** On Opzet: Rol toevoegen (E11), a new role without certificates, with its eleven questions by place. */
export async function addRole(page: Page): Promise<void> {
  // Rol toevoegen opens the window; a new role has its own page (E4.6 4, O.48).
  await page.getByRole("button", { name: t("roles:add"), exact: true }).click();
  await page.getByRole("link", { name: t("roles:pick.new"), exact: true }).click();
  await expect(page).toHaveURL(route("projectRoleNew"));
  await page.getByLabel(t("role:name"), { exact: true }).fill(roleName);
  // No required certificates. The questions are answered on the same page, and saved at once with the role.
  await answerRoleQuestions(page, false);
  await page.getByRole("button", { name: t("role:save"), exact: true }).click();
  await expect(page).toHaveURL(route("projectRoles"));
}

/**
 * The eleven questions of a role (O.48), with roleAnswers: a choice closes the question and opens the next one
 * without an answer. On the job of a zzp'er (saved) each choice is saved at once; on a new role the page saves later.
 */
export async function answerRoleQuestions(page: Page, saved = true): Promise<void> {
  const sent: Promise<unknown>[] = [];
  const onRequest = (request: Request) => {
    if (saved && request.method() === "POST" && request.url().includes("/rpc/answer_role_question")) sent.push(request.response());
  };
  page.on("request", onRequest);
  for (const [index, choice] of roleAnswers.entries()) {
    const row = page.locator(`[data-question="${index + 1}"]`);
    // A question without an answer on the job opens with a click on its button; the first may be open already.
    if ((await row.getAttribute("data-open")) === null) await row.getByRole("button", { name: t("role:questions.answer"), exact: true }).click();
    const radio = row.getByRole("radiogroup").getByRole("radio").nth(choice);
    await radio.click();
    await expect(row).not.toHaveAttribute("data-open");
  }
  const progress = page.getByText(t("role:questions.progress", { count: roleAnswers.length }), { exact: true });
  await expect(progress).toBeVisible();
  // Each choice is sent at once and the last ones may still be on their way: wait for every answer, so going to the
  // next page cannot cut one off.
  page.off("request", onRequest);
  await Promise.all(sent);
}

/** A step of the project (E4): Opzet, Uitvragen, Inplannen or Dossiers, by the key of its text. */
export async function openStep(page: Page, step: "setup" | "ask" | "team" | "dossiers", key: RouteKey): Promise<void> {
  await page
    .getByRole("navigation", { name: t("project:steps.label") })
    .getByRole("link", { name: new RegExp(t(`project:steps.${step}`)) })
    .click();
  await expect(page).toHaveURL(route(key));
}

// The intake (F2) by the key of the question: the place of the answer, or the year for a year. A zzp'er with
// several clients and his own way of working (step 2.19).
export const intakeAnswers: Record<string, number> = {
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

/** Fills in and sends the intake on F2, the questions from the current version in the database; lands on the passport. */
export async function fillIntake(page: Page): Promise<void> {
  await expect(page).toHaveURL(route("intake"));
  await expect(page.getByRole("button", { name: t("intake:submit"), exact: true })).toBeVisible();
  const questions = page.locator("form[data-form='intake'] [data-question]");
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
  await page.getByRole("button", { name: t("intake:submit"), exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: t("intake:submit"), exact: true }).click();
  await expect(page).toHaveURL(route("passport"));
}

/** In Inplannen (J2, O.50) the first open place on the board: its menu lists who said yes there and your own people. */
export async function pickOnOpenPlace(page: Page, who: string): Promise<void> {
  await page.getByRole("button", { name: tPattern("team:board.slot.openLabel") }).first().click();
  const menu = page.getByRole("menu");
  await menu.getByRole("menuitem", { name: new RegExp(who) }).click();
  await expect(menu).toBeHidden();
  // The name stands there at once while it saves; only the real place says it is saved.
  await expect(page.locator("[data-board-slot='pending']")).toHaveCount(0);
  await expect(page.locator("[data-board-place]").filter({ hasText: who }).first()).toBeVisible();
}

/** Mensen vragen in Uitvragen (J16): asks one zzp'er for every open place. Returns the path of his link (D4). */
export async function askPerson(page: Page, projectId: string, person: Account): Promise<string> {
  await page.goto(`${href("projectAsk", { id: projectId })}?uitvraag=nieuw`);
  await page.getByRole("checkbox", { name: t("ask:who.choose", { name: fullName(person) }), exact: true }).click();
  const since = mailSince();
  await page.getByRole("button", { name: t("ask:send.to", { count: 1 }), exact: true }).click();
  await expect(page.getByText(t("ask:send.done"), { exact: true })).toBeVisible();
  return linkIn(await waitForMail(person.email, "ask.new", since), "/uitvraag/");
}

/** His answer (F8): yes on the first line, with his first terms at an hourly rate. He is logged in. */
export async function sayYes(page: Page, askPath: string, hourlyRate: string): Promise<void> {
  await page.goto(askPath);
  await expect(page).toHaveURL(route("myInquiry"));
  await page.getByRole("radio", { name: t("askAnswer:option.yes"), exact: true }).first().click();
  // Without Mijn voorwaarden he fills them in first; they go with his yes.
  await page.getByLabel(t("ownTerms:set.name"), { exact: true }).fill("Standaard");
  await page.getByRole("radio", { name: t("terms:rate.unit.hour"), exact: true }).check();
  await page.getByLabel(t("terms:rate.amount"), { exact: true }).fill(hourlyRate);
  await page.getByRole("button", { name: t("askAnswer:terms.none.submit"), exact: true }).click();
  await expect(page.getByText(t("askAnswer:terms.none.done"), { exact: true })).toBeVisible();
  await page.getByRole("button", { name: t("askAnswer:submit"), exact: true }).click();
  await expect(page.getByText(tPattern("askAnswer:sent"))).toBeVisible();
}

/**
 * Puts him on the open place in Inplannen, voorlopig and without a message, then makes him vast on that shift:
 * only then he hears it, with mail.ask.approved (3.197). Returns the path of his job (F4).
 */
export async function placeAsked(page: Page, projectId: string, person: Account): Promise<string> {
  await page.goto(href("projectTeam", { id: projectId }));
  const name = fullName(person);
  await pickOnOpenPlace(page, name);
  const since = mailSince();
  await page.locator("[data-board-place]").getByRole("button", { name: new RegExp(name) }).first().click();
  await page.getByRole("menu").getByRole("menuitem", { name: t("team:board.menu.firm"), exact: true }).click();
  return linkIn(await waitForMail(person.email, "ask.approved", since), "/klussen/");
}

/**
 * The row of a person in Inplannen (J2) or in Dossiers (E4.1): in the list of people, not in Wat op je wacht.
 * The list of a group holds his row, so the item without a list inside.
 */
export function personRow(page: Page, person: Account): Locator {
  const list = page.locator("[data-team-people]").or(page.getByRole("region", { name: t("project:section.people") }));
  return list.getByRole("listitem").filter({ hasText: person.lastName }).filter({ hasNot: page.getByRole("listitem") });
}

/**
 * Afronden (E7) of the dossier with a person, from Dossiers (P.24): the answers of the role read with one button,
 * question 12 and 13 as his intake says, then the outcome. Lands back in Dossiers: the dossier is afgerond, so he
 * can be confirmed. His intake must be in.
 */
export async function completeDossier(page: Page, projectId: string, person: Account, answers: readonly number[] = [0, 0]): Promise<void> {
  await page.goto(href("projectDossiers", { id: projectId }));
  const row = personRow(page, person);
  await expect(row.getByText(t("status:step.you_complete"), { exact: true })).toBeVisible({ timeout: 30_000 });
  await row.getByRole("button", { name: t("status:step.action.you_complete"), exact: true }).click();
  await expect(page).toHaveURL(route("dossierComplete"));
  const step1 = page.locator("[data-step='1']");
  await step1.getByRole("button", { name: tPattern("complete:allRead") }).click();
  await expect(step1.getByText(tPattern("complete:allRead.done"))).toBeVisible();
  const step2 = page.locator("[data-step='2']");
  for (const [index, choice] of answers.entries()) {
    const number = roleAnswers.length + index + 1;
    await answerPersonQuestion(step2, number, choice);
  }
  await page.getByRole("button", { name: t("complete:outcome"), exact: true }).click();
  await expect(page).toHaveURL(route("projectDossiers"));
  await expect(page.getByText(t("complete:done"), { exact: true })).toBeVisible();
}

/**
 * From Dossiers: the planner locks the dossier of `person` (with a reason at Twijfel) and signs while locking; then
 * the zzp'er signs through the link in his mail, in a browser without a session (D3). Since O.51 the signature
 * confirms nothing: only the planner vastlegt (3.199). Ends on the dossier of the planner.
 */
export async function lockAndSign(page: Page, browser: Browser, projectId: string, person: Account, run: string): Promise<void> {
  await page.goto(href("projectDossiers", { id: projectId }));
  await personRow(page, person).getByRole("button", { name: t("status:step.action.you_lock"), exact: true }).click();
  await expect(page).toHaveURL(route("dossier"));
  const lock = page.getByRole("button", { name: t("dossier:lock"), exact: true });
  await expect(lock).toBeVisible();
  if (await page.getByRole("heading", { name: t("dossier:doubt.title"), exact: true }).isVisible()) {
    await page.getByRole("radio", { name: t("dossier:doubt.proceed") }).check();
    await page.getByLabel(t("dossier:doubt.motivation"), { exact: true }).fill(`Doorgaan in de test ${run}: de werkwijze is besproken.`);
    await page.getByRole("button", { name: t("dossier:doubt.save"), exact: true }).click();
    // Vastleggen is open once the decision is in (dossier:doubt.blocked until then).
    await expect(page.getByText(t("dossier:doubt.blocked"), { exact: true })).toHaveCount(0);
  }
  await expect(lock).toBeEnabled();
  await lock.click();
  const dialog = page.getByRole("dialog", { name: t("dossier:lock.title") });
  const since = mailSince();
  await dialog.getByRole("button", { name: t("dossier:lock"), exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(tPattern("dossier:locked.waiting"))).toBeVisible();

  // Dossiers says he still has to sign, until he does.
  await page.goto(href("projectDossiers", { id: projectId }));
  await expect(page.getByText(t("people:waiting.signature", { name: fullName(person) }), { exact: true })).toBeVisible();

  const signPath = linkIn(await waitForMail(person.email, "sign.requestLocked", since), "/ondertekenen/");
  const signer = await freshContext(browser);
  try {
    const signPage = await signer.newPage();
    await signPage.goto(signPath);
    await expect(signPage).toHaveURL(route("linkSign"));
    await signPage.getByRole("heading", { name: t("sign:others.title"), exact: true }).scrollIntoViewIfNeeded();
    await signPage.getByRole("checkbox", { name: t("sign:agree") }).check();
    const submit = signPage.getByRole("button", { name: t("sign:submit"), exact: true });
    const done = signPage.getByText(t("sign:done.title"), { exact: true });
    const unread = signPage.getByText(t("sign:unread"), { exact: true });
    // Signing puts the evidence sheet behind the original and mails both: give it time.
    await submit.click();
    await expect(done.or(unread)).toBeVisible({ timeout: 30_000 });
    if (await unread.isVisible()) await submit.click();
    await expect(done).toBeVisible({ timeout: 30_000 });
  } finally {
    await signer.close();
  }
}
