// E4.3 Buitenland (step 2.13, DOSSIER 9, ARCHITECTUUR 3.74): only when a role works outside the
// Netherlands. Per country the rules with their source and when Kordis last checked them; per person the
// questions, the items with Bewijs bekijken and Herinner, and what the company arranges itself. Kordis
// submits nothing: it keeps track of whether it happened.
import { useQuery } from "@tanstack/react-query";
import "~/core/i18n/abroad";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { CountryRules } from "~/core/patterns";
import { EmptyState, ErrorState, InlineNotice, Skeleton } from "~/core/ui";
import { fetchProjectAbroad } from "~/modules/projects/abroad";
import { AbroadPersonCard } from "~/modules/projects/components/abroad/AbroadPersonCard";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export default function ProjectAbroadTab() {
  const text = useText();
  const { project } = useProjectOutlet();
  const abroad = useQuery({ queryKey: ["projectAbroad", project.id], queryFn: () => fetchProjectAbroad(project.id) });
  const refresh = () => void abroad.refetch();

  if (abroad.isError) {
    return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />;
  }
  if (abroad.isPending) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="card" />
        <Skeleton shape="card" />
      </div>
    );
  }
  const data = abroad.data;
  if (!data) return <EmptyState title={text("common.error.notFound")} />;
  if (!data.active) return <EmptyState title={text("abroad.none.title")} body={text("abroad.none.body")} />;

  return (
    <div data-tab="abroad" className="flex flex-col gap-6">
      <InlineNotice variant="neutral" title={text("abroad.note")} />
      {data.countries.map((c) => (
        <CountryRules key={c.code} overview={c} side="company" />
      ))}
      {data.people.length > 0 && (
        <section className="flex flex-col gap-4">
          <h3 className="m-0 text-[17px] font-medium">{text("abroad.people.title")}</h3>
          {data.people.map((person) => (
            <AbroadPersonCard
              key={person.bookingId}
              person={person}
              overview={data.countries.find((c) => c.code === person.countryCode)}
              onChanged={refresh}
            />
          ))}
        </section>
      )}
    </div>
  );
}
