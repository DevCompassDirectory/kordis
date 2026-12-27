// /uitvragen/nieuw, /uitvragen/:id and /uitvragen/:id/bewerken (U.8): E14 and E15 are gone, but these addresses
// were mailed. An inquiry opens in Uitvragen of its project (J16), with ?uitvraag= so Wat er binnenkwam opens it.
// Without an id, or when the inquiry is not found or not his, Uitvragen (E13).
import { useQuery } from "@tanstack/react-query";
import { Navigate, useParams } from "react-router";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { ErrorState, Skeleton } from "~/core/ui";
import { fetchInquiryProject } from "~/modules/inquiries/inquiries";

export default function InquiryRedirectPage() {
  const text = useText();
  const { id = null } = useParams();
  const project = useQuery({
    queryKey: ["inquiryProject", id],
    queryFn: () => fetchInquiryProject(id!),
    enabled: id !== null,
  });
  if (id === null) return <Navigate replace to={href("inquiries")} />;
  if (project.isError) {
    return (
      <PageShell title={null} primaryAction={null}>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void project.refetch()}
        />
      </PageShell>
    );
  }
  if (project.isPending) {
    return (
      <PageShell title={null} primaryAction={null}>
        <Skeleton shape="card" />
      </PageShell>
    );
  }
  if (!project.data) return <Navigate replace to={href("inquiries")} />;
  return <Navigate replace to={`${href("projectAsk", { id: project.data })}?uitvraag=${id}`} />;
}
