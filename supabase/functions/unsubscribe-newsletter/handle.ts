// unsubscribe-newsletter: /nieuwsbrief/afmelden/:token, the link under every newsletter
// (ARCHITECTUUR 3.29). One click, without logging in; a second click says the same.
import { type TokenDeps, handleToken } from "../_shared/tokenLink.ts";

export const ACTION = "unsubscribe-newsletter";
export type Deps = TokenDeps;

export function handle(request: Request, deps: Deps): Promise<Response> {
  return handleToken(request, ACTION, deps);
}
