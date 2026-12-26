// E4.3 Buitenland (step 2.13, DOSSIER 9, ARCHITECTUUR 3.74), a part of Dossiers since 25-12 (3.101): only when
// a role works outside the Netherlands; otherwise the part is not there. Per country the rules with their source and when Kordis last checked them; per person the
// questions, the items with Bewijs bekijken and Herinner, and what the company arranges itself. Kordis
// submits nothing: it keeps track of whether it happened. Per persoon is an Accordion (ARCHITECTUUR 3.102), each person
// one closed row with what is still to be arranged; who still has something to arrange stands open.
import { useQuery } from "@tanstack/react-query";
import "~/core/i18n/abroad";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { CountryRules } from "~/core/patterns";
import {
  Accordion,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
} from "~/core/ui";
import { fetchProjectAbroad } from "~/modules/projects/abroad";
import { AbroadPersonCard } from "~/modules/projects/components/abroad/AbroadPersonCard";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export default function ProjectAbroadTab() {
  const text = useText();
  const { project } = useProjectOutlet();
  const abroad = useQuery({
    queryKey: ["projectAbroad", project.id],
    queryFn: () => fetchProjectAbroad(project.id),
  });
  const refresh = () => void abroad.refetch();

  if (abroad.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={refresh}
      />
    );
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
  if (!data.active) return null;

  return (
    <div data-tab="abroad" className="flex flex-col gap-4">
      <InlineNotice variant="neutral" title={text("abroad.note")} />
      {data.countries.map((c) => (
        <CountryRules key={c.code} overview={c} side="company" />
      ))}
      {data.people.length > 0 && (
        <section
          data-abroad-people=""
          aria-labelledby="abroad-people-title"
          className="flex flex-col gap-4"
        >
          {/* Under the h2 Buitenland of Dossiers, and above the names of the items: 15 semibold (rule 5). */}
          <div className="flex min-h-[34px] items-center">
            <h3
              id="abroad-people-title"
              className="m-0 text-[15px] leading-6 font-semibold"
            >
              {text("abroad.people.title")}
            </h3>
          </div>
          <Accordion separate>
            {data.people.map((person) => (
              <AbroadPersonCard
                key={person.bookingId}
                person={person}
                overview={data.countries.find(
                  (c) => c.code === person.countryCode,
                )}
                onChanged={refresh}
              />
            ))}
          </Accordion>
        </section>
      )}
    </div>
  );
}
