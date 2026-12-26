// The planning of a project, read once and shared by the tab Dagen, the step bar and the head.
import { useQuery } from "@tanstack/react-query";
import { fetchPlanning } from "~/modules/projects/planning";

export const planningKey = (projectId: string | undefined) => [
  "projectPlanning",
  projectId,
];

export function usePlanning(projectId: string | undefined) {
  return useQuery({
    queryKey: planningKey(projectId),
    queryFn: () => fetchPlanning(projectId!),
    enabled: Boolean(projectId),
  });
}
