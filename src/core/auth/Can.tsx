import type { ReactNode } from "react";
import { useActiveParty } from "./activeParty";
import { hasPermission, type PermissionKey, permissions } from "./permissions";
import { useIsProjectLead } from "./projectLead";

export interface CanProps {
  do: PermissionKey;
  on?: { projectId?: string };
  children: ReactNode;
  otherwise?: ReactNode;
}

/**
 * For roles within your own company (COMPONENTS 6.6). The interface hides, the database guards. "own"
 * means: you lead this project. Without a project, "own" does not count.
 */
export function Can({ do: key, on, children, otherwise = null }: CanProps) {
  const state = useActiveParty();
  const role = state.status === "ready" ? state.party.role : null;
  const needsLead = role !== null && (permissions[key] as Record<string, true | "own" | undefined>)[role] === "own";
  const isLead = useIsProjectLead(needsLead ? on?.projectId : undefined);
  if (!role) return <>{otherwise}</>;
  return <>{hasPermission(role, key, { isProjectLead: isLead === true }) ? children : otherwise}</>;
}
