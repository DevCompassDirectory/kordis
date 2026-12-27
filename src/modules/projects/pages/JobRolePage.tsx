// De rol op je klus (E11 in een keten, P.23). A zzp'er who takes someone along gives him a role of his own business
// (E6 in de keten). The project is the company's, so he does not see its pages; here, under his own job, he answers
// the eleven questions of that role, once for whoever he takes along in it. Then on to the dossier (F4 9, E9).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import "~/core/i18n/hire";
import "~/core/i18n/roles";
import { PageShell } from "~/core/layout";
import { useText } from "~/core/i18n/useText";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, Skeleton } from "~/core/ui";
import { RoleQuestions } from "~/modules/projects/components/RoleQuestions";
import { fetchRoleQuestions } from "~/modules/projects/roles";
import { roleKey, useRole } from "~/modules/projects/useRoles";

export default function JobRolePage() {
  const text = useText();
  const { id, roleId } = useParams();
  const queryClient = useQueryClient();
  const role = useRole(roleId);
  const questions = useQuery({
    queryKey: ["roleQuestions", roleId],
    queryFn: () => fetchRoleQuestions(roleId!),
    enabled: Boolean(roleId),
  });
  if (role.isSuccess && role.data === null) notFound();
  const back = { label: text("hire.chain.back"), href: href("job", { id: id ?? "" }) };

  let body;
  if (role.isError || questions.isError) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => {
          void role.refetch();
          void questions.refetch();
        }}
      />
    );
  } else if (!role.data || !questions.data) {
    body = <Skeleton shape="card" />;
  } else {
    body = (
      <div data-page="job-role" className="flex max-w-[640px] flex-col gap-6">
        <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("hire.chain.role.body")}</p>
        <RoleQuestions
          roleId={role.data.id}
          questions={questions.data}
          answers={role.data.answers}
          lockedDossiers={role.data.lockedDossiers}
          onSaved={() => void queryClient.invalidateQueries({ queryKey: roleKey(roleId) })}
        />
        <div>
          <Button variant="secondary" href={href("job", { id: id ?? "" })}>
            {text("hire.chain.role.toDossier")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PageShell title={role.data?.name ?? null} primaryAction={null} back={back}>
      {body}
    </PageShell>
  );
}
