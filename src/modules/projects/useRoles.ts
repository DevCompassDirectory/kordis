// The kinds of certificates and the roles of a project, read once and shared through the query cache.
import { useQuery } from "@tanstack/react-query";
import { fetchCertificateTypes } from "~/core/data/certificateTypes";
import { fetchExampleRoles } from "~/core/roles/workRoles";
import { fetchProjectRoles, fetchRole, fetchRoleChoices } from "~/modules/projects/roles";

export const projectRolesKey = (projectId: string, orgId: string | null) => [
  "projectRoles",
  projectId,
  orgId,
];
export const roleKey = (roleId: string | undefined) => ["projectRole", roleId];

export function useCertificateTypes() {
  return useQuery({
    queryKey: ["certificateTypes"],
    queryFn: fetchCertificateTypes,
    staleTime: 60 * 60 * 1000,
  });
}

export function useProjectRoles(projectId: string, orgId: string | null) {
  return useQuery({
    queryKey: projectRolesKey(projectId, orgId),
    queryFn: () => fetchProjectRoles(projectId, orgId!),
    enabled: orgId !== null,
  });
}

/** The roles used before and the examples, for Rol toevoegen. Its key starts as that of the roles, so adding one reads both again. */
export function useRoleChoices(projectId: string, orgId: string) {
  return {
    own: useQuery({ queryKey: [...projectRolesKey(projectId, orgId), "choices"], queryFn: () => fetchRoleChoices(projectId, orgId) }),
    examples: useQuery({ queryKey: ["exampleRoles"], queryFn: fetchExampleRoles }),
  };
}

export function useRole(roleId: string | undefined) {
  return useQuery({
    queryKey: roleKey(roleId),
    queryFn: () => fetchRole(roleId!),
    enabled: Boolean(roleId),
  });
}
