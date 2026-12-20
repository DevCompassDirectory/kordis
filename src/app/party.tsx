// The company you work for, given once by AppLayout to everything inside the app (ARCHITECTUUR 3.40).
import { createContext, useContext } from "react";
import type { ActiveParty } from "~/core/auth/activeParty";

export interface PartyContextValue {
  party: ActiveParty;
  parties: ActiveParty[];
  /** Work for another company: everything read is thrown away, then on to its start. */
  switchTo: (orgId: string) => void;
}

export const PartyContext = createContext<PartyContextValue | null>(null);

export function useParty(): PartyContextValue {
  const value = useContext(PartyContext);
  if (!value) throw new Error("useParty outside AppLayout");
  return value;
}
