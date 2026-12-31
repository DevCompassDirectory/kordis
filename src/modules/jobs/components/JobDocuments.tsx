// Documenten on the job (F4 3, O.47c): what the company put ready for him on this project, to read or to sign. Without
// documents there is no card. When reading them fails it says so: he may have something to sign.
import "~/core/i18n/jobs";
import { useQuery } from "@tanstack/react-query";
import { openDocument } from "~/core/data/openDocument";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, useToast } from "~/core/ui";
import { jobBlock, jobBlockTitle, jobRow, jobRows } from "~/modules/jobs/components/block";
import { fetchJobDocuments } from "~/modules/jobs/jobs";

export function JobDocuments({ bookingId }: { bookingId: string }) {
  const text = useText();
  const toast = useToast();
  // Always read again: he comes back here right after signing.
  const docs = useQuery({ queryKey: ["jobDocuments", bookingId], queryFn: () => fetchJobDocuments(bookingId), staleTime: 0 });
  if (docs.isPending || docs.data?.length === 0) return null;
  return (
    <section data-job-documents="" className={jobBlock}>
      <h2 className={jobBlockTitle}>{text("job.documents.title")}</h2>
      {docs.isError ? (
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void docs.refetch()} />
      ) : (
        <ul className={jobRows}>
          {docs.data.map((doc) => (
            <li key={doc.id} data-job-document={doc.state} className={jobRow}>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">{doc.title}</span>
                <span className="block text-[12.5px] leading-[18px] text-text-secondary">{text(`job.documents.${doc.state}`)}</span>
              </span>
              {doc.requestId ? (
                <Button size="sm" variant="primary" href={href("signingDocument", { id: doc.requestId })}>
                  {text("job.documents.toSign")}
                </Button>
              ) : (
                <Button size="sm" onClick={() => void openDocument(doc.filePath).catch(() => toast.problem(text("common.state.failed.title")))}>
                  {text("job.documents.open")}
                  <span className="sr-only"> {doc.title}</span>
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
