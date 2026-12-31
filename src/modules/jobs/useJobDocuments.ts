// The documents of the project for this job, for the card and for Wat er nog nodig is.
import { useQuery } from "@tanstack/react-query";
import { fetchJobDocuments } from "~/modules/jobs/jobs";

export function useJobDocuments(bookingId: string) {
  // Always read again: he comes back to the job right after signing.
  return useQuery({ queryKey: ["jobDocuments", bookingId], queryFn: () => fetchJobDocuments(bookingId), staleTime: 0 });
}
