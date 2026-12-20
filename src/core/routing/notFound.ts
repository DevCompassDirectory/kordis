// Does not exist, and may not be seen, are one answer (I1, DATABASE 12.1). A page or a loader that gets
// no data throws this, and the error boundary shows the same page as for an unknown address.
import { isRouteErrorResponse } from "react-router";
import { NotFoundError } from "~/core/data/queryClient";

export function notFound(): never {
  throw new NotFoundError();
}

export function isNotFound(error: unknown): boolean {
  return error instanceof NotFoundError || (isRouteErrorResponse(error) && error.status === 404);
}
