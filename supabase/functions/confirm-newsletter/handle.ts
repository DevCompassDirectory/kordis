// confirm-newsletter: the button on /nieuwsbrief/bevestigen/:token (ARCHITECTUUR 3.29). Only this puts an
// address on the list, with the moment and the address of the sender (DATABASE 3.8).
import { type TokenDeps, handleToken } from "../_shared/tokenLink.ts";

export const ACTION = "confirm-newsletter";
export type Deps = TokenDeps;

export function handle(request: Request, deps: Deps): Promise<Response> {
  return handleToken(request, ACTION, deps);
}
