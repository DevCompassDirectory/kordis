import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";
import { files, routePath } from "./core/routing/paths";
import { legalPages } from "./site/legalPages";

// The paths come from the register in core/routing/paths.ts. A page is added here when it is built.
// /_dev/ui, /_dev/site and /_dev/paginas exist only in `npm run dev` and are not in the register: they never reach the build (ARCHITECTUUR 3.15).
const devOnly =
  process.env.NODE_ENV === "production"
    ? []
    : [route("_dev/ui", "dev/UiCatalogPage.tsx"), route("_dev/site", "dev/SiteCatalogPage.tsx"), route("_dev/paginas", "dev/PagesPage.tsx")];

// A tab of the project is a route under it, so its path is the part after the project (E4 8).
const tabPath = (
  key:
    | "projectDossiers"
    | "projectPeople"
    | "projectDocuments"
    | "projectHistory"
    | "projectAbroad"
    | "projectChain"
    | "projectRoles"
    | "projectDays"
    | "projectAsk"
    | "projectTeam"
    | "projectHire"
    | "projectCosts"
    | "projectChat",
) => routePath(key).slice(routePath("project").length + 1);

export default [
  index("site/pages/HomePage.tsx"),
  route(routePath("features"), "site/pages/FeaturesPage.tsx"),
  route(routePath("featuresPeople"), "site/pages/CorePage.tsx"),
  route(routePath("featuresPlanning"), "site/pages/PlanningPage.tsx"),
  route(routePath("pricing"), "site/pages/PricingPage.tsx"),
  route(routePath("faq"), "site/pages/FaqPage.tsx"),
  route(routePath("blog"), "site/pages/BlogPage.tsx"),
  route(routePath("blogPost"), "site/pages/BlogPostPage.tsx"),
  route(routePath("forCompanies"), "site/pages/CompaniesPage.tsx"),
  route(routePath("forWorkers"), "site/pages/WorkersPage.tsx"),
  route(routePath("ownCrew"), "site/pages/CrewPage.tsx"),
  route(routePath("contact"), "site/pages/ContactPage.tsx"),
  route(routePath("pilot"), "site/pages/PilotPage.tsx"),
  ...legalPages.map((page) =>
    route(routePath(page.route), "site/pages/LegalPage.tsx", {
      id: `legal-${page.route}`,
    }),
  ),
  route(routePath("linkNewsletterConfirm"), "site/pages/NewsletterConfirmPage.tsx"),
  route(routePath("linkNewsletterUnsubscribe"), "site/pages/NewsletterUnsubscribePage.tsx"),
  route(routePath("linkInvite"), "modules/links/pages/InvitePage.tsx"),
  route(routePath("linkIntro"), "modules/network/pages/IntroPage.tsx"),
  route(routePath("linkJob"), "modules/jobs/pages/JobLinkPage.tsx"),
  route(routePath("linkSign"), "modules/signing/pages/SignLinkPage.tsx"),
  route(routePath("linkInquiry"), "modules/inquiries/pages/InquiryLinkPage.tsx"),
  layout("site/frame/SiteLayout.tsx", [
    route(routePath("login"), "modules/auth/pages/LoginPage.tsx"),
    route(routePath("forgotPassword"), "modules/auth/pages/ForgotPasswordPage.tsx"),
    route(routePath("resetPassword"), "modules/auth/pages/ResetPasswordPage.tsx"),
    route(routePath("register"), "modules/auth/pages/ChooseAccountPage.tsx"),
    route(routePath("registerForm"), "modules/auth/pages/RegisterPage.tsx"),
    route(routePath("confirmEmail"), "modules/auth/pages/ConfirmEmailPage.tsx"),
  ]),
  layout("app/AppLayout.tsx", [
    route(routePath("start"), "modules/start/pages/StartPage.tsx"),
    route(routePath("passport"), "modules/passport/pages/PassportPage.tsx"),
    route(routePath("agenda"), "modules/agenda/pages/AgendaPage.tsx"),
    route(routePath("notifications"), "modules/notifications/pages/NotificationsPage.tsx"),
    // Berichten (J8): the list stays while a conversation opens beside it, so the conversation is a route under it.
    route(routePath("messages"), "modules/messages/pages/MessagesPage.tsx", [
      index("modules/messages/pages/MessagesIndex.tsx"),
      route(routePath("conversation").slice(routePath("messages").length + 1), "modules/messages/pages/ConversationPage.tsx"),
    ]),
    layout("app/guards/SoleTraderLayout.tsx", [
      route(routePath("intake"), "modules/passport/pages/IntakePage.tsx"),
      route(routePath("ownTerms"), "modules/passport/pages/OwnTermsPage.tsx"),
      route(routePath("availability"), "modules/agenda/pages/AvailabilityPage.tsx"),
      route(routePath("jobs"), "modules/jobs/pages/JobsPage.tsx"),
      route(routePath("job"), "modules/jobs/pages/JobPage.tsx"),
      route(routePath("jobCrewHire"), "modules/projects/pages/CrewHirePage.tsx"),
      route(routePath("jobRole"), "modules/projects/pages/JobRolePage.tsx"),
      route(routePath("myInquiries"), "modules/inquiries/pages/MyInquiriesPage.tsx"),
      route(routePath("myInquiry"), "modules/inquiries/pages/MyInquiryPage.tsx"),
    ]),
    route(routePath("projects"), "modules/projects/pages/ProjectsPage.tsx"),
    route(routePath("projectNew"), "modules/projects/pages/ProjectNewPage.tsx"),
    route(routePath("projectEdit"), "modules/projects/pages/ProjectEditPage.tsx"),
    // Een rol (O.48): a page of its own with its crumb, as Project bewerken; nieuw stands before :roleId.
    route(routePath("projectRoleNew"), "modules/projects/pages/ProjectRoleNewPage.tsx"),
    route(routePath("projectRole"), "modules/projects/pages/ProjectRolePage.tsx"),
    route(routePath("project"), "modules/projects/pages/ProjectPage.tsx", [
      index("modules/projects/pages/ProjectIndex.tsx"),
      route(tabPath("projectRoles"), "modules/projects/pages/ProjectPlanTab.tsx"),
      route(tabPath("projectAsk"), "modules/projects/pages/ProjectAskTab.tsx"),
      route(tabPath("projectTeam"), "modules/projects/pages/ProjectTeamTab.tsx"),
      route(tabPath("projectDossiers"), "modules/projects/pages/ProjectDossiersTab.tsx"),
      // The old addresses open the right step (E4 6). Persoon inhuren (E6) is gone since O.53a: it opens Uitvragen.
      ...(["projectPeople", "projectDocuments", "projectAbroad", "projectChain", "projectDays", "projectHire"] as const).map((key) =>
        route(tabPath(key), "modules/projects/pages/ProjectRedirect.tsx", { id: `redirect-${key}` }),
      ),
      route(tabPath("projectCosts"), "modules/projects/pages/ProjectCostsTab.tsx"),
      route(tabPath("projectHistory"), "modules/projects/pages/ProjectHistoryTab.tsx"),
      route(tabPath("projectChat"), "modules/projects/pages/ProjectChatTab.tsx"),
    ]),
    // Het Planbord (J5, P.15): only owner and planner; a project lead or an employee gets I2.
    layout("app/guards/RequirePlanBoard.tsx", [route(routePath("planBoard"), "modules/planboard/pages/PlanBoardPage.tsx")]),
    // Terugblik (J9, P.16): everyone who works for a party, but an employee or a crewlid has no job (J9 7).
    layout("app/guards/RequireReviews.tsx", [
      route(routePath("reviews"), "modules/reviews/pages/ReviewsPage.tsx"),
      route(routePath("review"), "modules/reviews/pages/ReviewPage.tsx"),
    ]),
    route(routePath("inquiries"), "modules/inquiries/pages/InquiryRedirectPage.tsx", { id: "inquiries" }),
    route(routePath("inquiryNew"), "modules/inquiries/pages/InquiryRedirectPage.tsx", { id: "inquiry-new" }),
    route(routePath("inquiryEdit"), "modules/inquiries/pages/InquiryRedirectPage.tsx", { id: "inquiry-edit" }),
    route(routePath("inquiry"), "modules/inquiries/pages/InquiryRedirectPage.tsx"),
    route(routePath("dossiers"), "modules/dossiers/pages/DossiersPage.tsx"),
    route(routePath("dossier"), "modules/dossiers/pages/DossierPage.tsx"),
    route(routePath("dossierComplete"), "modules/dossiers/pages/CompletePage.tsx"),
    route(routePath("signing"), "modules/signing/pages/SigningPage.tsx"),
    route(routePath("signingDocument"), "modules/signing/pages/SignAppPage.tsx"),
    route(routePath("network"), "modules/network/pages/NetworkPage.tsx"),
    route(routePath("networkStaff"), "modules/network/pages/StaffPage.tsx"),
    route(routePath("networkSuppliers"), "modules/crew/pages/CrewAgreementsPage.tsx"),
    route(routePath("networkPerson"), "modules/network/pages/NetworkPersonPage.tsx"),
    layout("app/guards/RequireCrewSupply.tsx", [
      route(routePath("crewRequests"), "modules/crew/pages/CrewRequestsPage.tsx"),
      route(routePath("crewRequestHire"), "modules/crew/pages/CrewRequestHirePage.tsx"),
      route(routePath("crewRequest"), "modules/crew/pages/CrewRequestPage.tsx"),
      route(routePath("crew"), "modules/crew/pages/CrewPage.tsx"),
      route(routePath("crewAvailability"), "modules/crew/pages/CrewAvailabilityPage.tsx"),
      route(routePath("crewMember"), "modules/crew/pages/CrewMemberPage.tsx"),
    ]),
    route(routePath("clients"), "modules/network/pages/ClientsPage.tsx"),
    route(routePath("client"), "modules/network/pages/ClientPage.tsx"),
    route(routePath("settings"), "modules/settings/pages/AccountPage.tsx"),
    route(routePath("settingsRoles"), "modules/settings/pages/RolesPage.tsx"),
    route(routePath("settingsRoleNew"), "modules/projects/pages/WorkRolePage.tsx", { id: "work-role-new" }),
    route(routePath("settingsRole"), "modules/projects/pages/WorkRolePage.tsx"),
    route(routePath("settingsPrivacy"), "modules/settings/pages/PrivacyPage.tsx"),
    route(routePath("settingsNotifications"), "modules/settings/pages/NotificationSettingsPage.tsx"),
    route(routePath("settingsCalendar"), "modules/settings/pages/CalendarLinkPage.tsx"),
    layout("app/guards/OwnerLayout.tsx", [
      route(routePath("settingsOrg"), "modules/settings/pages/OrganizationPage.tsx"),
      route(routePath("settingsTeam"), "modules/settings/pages/TeamPage.tsx"),
      route(routePath("settingsModules"), "modules/settings/pages/ModulesPage.tsx"),
    ]),
  ]),
  // Our own admin: I1 for everyone but the admin of Kordis (ARCHITECTUUR 3.46).
  layout("app/AdminLayout.tsx", [
    route(routePath("admin"), "modules/admin/pages/AdminHomePage.tsx"),
    route(routePath("adminVisits"), "modules/admin/pages/AdminVisitsPage.tsx"),
    route(routePath("adminErrors"), "modules/admin/pages/AdminErrorsPage.tsx"),
    route(routePath("adminReports"), "modules/admin/pages/AdminReportsPage.tsx"),
    route(routePath("adminNewsletter"), "modules/admin/pages/AdminNewsletterPage.tsx"),
    route(routePath("adminAdmins"), "modules/admin/pages/AdminAdminsPage.tsx"),
    route(routePath("adminSettings"), "modules/admin/pages/AdminSettingsPage.tsx"),
    route(routePath("adminCertificates"), "modules/admin/pages/AdminCertificatesPage.tsx"),
    route(routePath("adminPosts"), "modules/admin/pages/AdminPostsPage.tsx"),
    route(routePath("adminPostNew"), "modules/admin/pages/AdminPostPage.tsx", { id: "adminPostNew" }),
    route(routePath("adminPost"), "modules/admin/pages/AdminPostPage.tsx", { id: "adminPost" }),
  ]),
  // The files for search engines and readers: routes without a page (ARCHITECTUUR 3.33).
  route(files.sitemap.slice(1), "site/files/sitemap.ts"),
  route(files.feed.slice(1), "site/files/feed.ts"),
  route(files.robots.slice(1), "site/files/robots.ts"),
  ...devOnly,
] satisfies RouteConfig;
