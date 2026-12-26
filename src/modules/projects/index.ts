// What other modules may use of the projects (ARCHITECTUUR 3.1): Inhuren from the network opens here.
export { HireStartDialog } from "./components/hire/HireStartDialog";
// The Startpunt (E1, 2.17): Herinner on a job without an answer, Afronden of a job, and whether there are projects.
export { remindBooking } from "./people";
export { fetchProjects } from "./projects";
export { useOpenDossier } from "./useOpenDossier";
// E6 under a crew request (J12, ARCHITECTUUR 3.109): Crew leveren shows it as a panel and on a phone as a page.
export {
  CrewRequestHire,
  crewRequestHireKey,
  type CrewRequestHireProps,
} from "./components/hire/CrewRequestHire";
export { cancelBooking } from "./people";
