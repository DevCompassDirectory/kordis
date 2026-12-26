// The project of a page and its tabs, read once and shared through the query cache.
import { useQuery } from "@tanstack/react-query";
import { fetchProject } from "~/modules/projects/projects";

export const projectKey = (id: string | undefined) => ["project", id];

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: projectKey(id),
    queryFn: () => fetchProject(id!),
    enabled: Boolean(id),
  });
}
