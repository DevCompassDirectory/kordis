// The cache of everything the app reads (ARCHITECTUUR 3.36). The provider goes into AppFrame at 0.6.
import { QueryClient } from "@tanstack/react-query";

/** A read that failed because it does not exist, or may not be seen. Trying again does not help. */
export class NotFoundError extends Error {
  constructor() {
    super("not_found");
    this.name = "NotFoundError";
  }
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // One more try for a network hiccup, never for something that does not exist.
        retry: (failures, error) => !(error instanceof NotFoundError) && failures < 1,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  });
}
