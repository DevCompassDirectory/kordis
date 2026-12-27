import type abroadTexts from "./locales/nl/abroad.json";
import type adminTexts from "./locales/nl/admin.json";
import type agreementTexts from "./locales/nl/agreement.json";
import type appTexts from "./locales/nl/app.json";
import type authTexts from "./locales/nl/auth.json";
import type hireTexts from "./locales/nl/hire.json";
import type intakeTexts from "./locales/nl/intake.json";
import type ownTermsTexts from "./locales/nl/ownTerms.json";
import type projectTexts from "./locales/nl/project.json";
import type projectsTexts from "./locales/nl/projects.json";
import type projectDocsTexts from "./locales/nl/projectDocs.json";
import type roleTexts from "./locales/nl/role.json";
import type rolesTexts from "./locales/nl/roles.json";
import type ownRolesTexts from "./locales/nl/ownRoles.json";
import type networkTexts from "./locales/nl/network.json";
import type personTexts from "./locales/nl/person.json";
import type clientsTexts from "./locales/nl/clients.json";
import type clientTexts from "./locales/nl/client.json";
import type introTexts from "./locales/nl/intro.json";
import type jobTexts from "./locales/nl/job.json";
import type jobsTexts from "./locales/nl/jobs.json";
import type completeTexts from "./locales/nl/complete.json";
import type peopleTexts from "./locales/nl/people.json";
import type inviteTexts from "./locales/nl/invite.json";
import type linkTexts from "./locales/nl/link.json";
import type passportTexts from "./locales/nl/passport.json";
import type privacyTexts from "./locales/nl/privacy.json";
import type settingsTexts from "./locales/nl/settings.json";
import type signTexts from "./locales/nl/sign.json";
import type signingTexts from "./locales/nl/signing.json";
import type uploadTexts from "./locales/nl/upload.json";
import type answerTexts from "./locales/nl/answer.json";
import type chainTexts from "./locales/nl/chain.json";
import type askTexts from "./locales/nl/ask.json";
import type askAnswerTexts from "./locales/nl/askAnswer.json";
import type crewAskTexts from "./locales/nl/crewAsk.json";
import type inquiriesTexts from "./locales/nl/inquiries.json";
import type inquiryTexts from "./locales/nl/inquiry.json";
import type myInquiriesTexts from "./locales/nl/myInquiries.json";
import type startTexts from "./locales/nl/start.json";
import type dossiersTexts from "./locales/nl/dossiers.json";
import type historyTexts from "./locales/nl/history.json";
import type availabilityTexts from "./locales/nl/availability.json";
import type agendaTexts from "./locales/nl/agenda.json";
import type notificationsTexts from "./locales/nl/notifications.json";
import type notificationTexts from "./locales/nl/notification.json";
import type notifSettingsTexts from "./locales/nl/notifSettings.json";
import type calendarTexts from "./locales/nl/calendar.json";
import type shiftTexts from "./locales/nl/shift.json";
import type daysTexts from "./locales/nl/days.json";
import type teamTexts from "./locales/nl/team.json";
import type staffTexts from "./locales/nl/staff.json";
import type crewAgreementsTexts from "./locales/nl/crewAgreements.json";
import type crewRequestsTexts from "./locales/nl/crewRequests.json";
import type crewTexts from "./locales/nl/crew.json";
import type chatTexts from "./locales/nl/chat.json";
import type messagesTexts from "./locales/nl/messages.json";
import type planBoardTexts from "./locales/nl/planBoard.json";
import type reviewTexts from "./locales/nl/review.json";
import common from "./locales/nl/common.json";
import dossier from "./locales/nl/dossier.json";
import question from "./locales/nl/question.json";
import site from "./locales/nl/site.json";
import status from "./locales/nl/status.json";
import system from "./locales/nl/system.json";
import terms from "./locales/nl/terms.json";

// Every namespace, one file per namespace from the TEKSTEN documents (ARCHITECTUUR 3.2 and 3.12).
// A new file goes here as well: `npm run texts` fails when one is missing.
export const resources = { common, dossier, question, site, status, system, terms } as const;

/**
 * The namespaces that load per part (ARCHITECTUUR 3.2): their texts come with the pages that use
 * them, never in the bundle of the site. The types know them from the start.
 */
export interface LazyResources {
  abroad: typeof abroadTexts;
  admin: typeof adminTexts;
  agreement: typeof agreementTexts;
  app: typeof appTexts;
  auth: typeof authTexts;
  complete: typeof completeTexts;
  hire: typeof hireTexts;
  intake: typeof intakeTexts;
  invite: typeof inviteTexts;
  link: typeof linkTexts;
  ownTerms: typeof ownTermsTexts;
  passport: typeof passportTexts;
  privacy: typeof privacyTexts;
  project: typeof projectTexts;
  projects: typeof projectsTexts;
  projectDocs: typeof projectDocsTexts;
  role: typeof roleTexts;
  roles: typeof rolesTexts;
  ownRoles: typeof ownRolesTexts;
  network: typeof networkTexts;
  person: typeof personTexts;
  clients: typeof clientsTexts;
  client: typeof clientTexts;
  intro: typeof introTexts;
  job: typeof jobTexts;
  jobs: typeof jobsTexts;
  people: typeof peopleTexts;
  settings: typeof settingsTexts;
  sign: typeof signTexts;
  signing: typeof signingTexts;
  upload: typeof uploadTexts;
  answer: typeof answerTexts;
  chain: typeof chainTexts;
  ask: typeof askTexts;
  askAnswer: typeof askAnswerTexts;
  crewAsk: typeof crewAskTexts;
  inquiries: typeof inquiriesTexts;
  inquiry: typeof inquiryTexts;
  myInquiries: typeof myInquiriesTexts;
  start: typeof startTexts;
  dossiers: typeof dossiersTexts;
  shift: typeof shiftTexts;
  days: typeof daysTexts;
  team: typeof teamTexts;
  staff: typeof staffTexts;
  crewAgreements: typeof crewAgreementsTexts;
  crewRequests: typeof crewRequestsTexts;
  crew: typeof crewTexts;
  chat: typeof chatTexts;
  messages: typeof messagesTexts;
  planBoard: typeof planBoardTexts;
  review: typeof reviewTexts;
  history: typeof historyTexts;
  availability: typeof availabilityTexts;
  agenda: typeof agendaTexts;
  notifications: typeof notificationsTexts;
  notification: typeof notificationTexts;
  notifSettings: typeof notifSettingsTexts;
  calendar: typeof calendarTexts;
}

type Resources = typeof resources & LazyResources;
export type Namespace = keyof Resources & string;

type PluralSuffix = "zero" | "one" | "two" | "few" | "many" | "other";
type WithoutPlural<K extends string> = K extends `${infer Base}_${PluralSuffix}` ? Base : K;

/** A key exactly as it is written in the TEKSTEN documents, such as `common.save`. */
export type TextKey = {
  [N in Namespace]: `${N}.${WithoutPlural<keyof Resources[N] & string>}`;
}[Namespace];

/** The values the app fills in, between braces in the text, such as `{name}`. */
export type TextValues = Record<string, string | number>;
