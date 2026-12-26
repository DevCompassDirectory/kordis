// A layout route for Terugblik (J9 7): owner, planner, a project lead and the zzp'er. A medewerker and a crewlid in
// service have no job, so no terugblik: they get common.error.notFound, as TEKSTEN-APP-MPB 3 says, and never I2.
// No key in permissions.ts fits: who may give one is decided per job by the database (review_reader_side).
import "~/core/i18n/review";
import { Outlet } from "react-router";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { Card, EmptyState } from "~/core/ui";
import { useParty } from "~/app/party";

export default function RequireReviews() {
  const text = useText();
  const { party } = useParty();
  if (party.role === "employee" || party.role === "crew") {
    return (
      <PageShell
        title={text("review.title")}
        primaryAction={null}
        width="content"
      >
        <Card>
          <EmptyState title={text("common.error.notFound")} />
        </Card>
      </PageShell>
    );
  }
  return <Outlet />;
}
