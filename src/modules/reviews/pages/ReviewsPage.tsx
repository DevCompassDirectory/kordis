// J9 Terugblik, /terugblik (P.16): the jobs that are over, in three tabs. In te vullen, Gegeven and Gekregen, newest
// first. No place in the menu (J9 2): the notification, the person in the network, the passport and the client lead
// here. No primary action: giving one happens per job. Never anything from the dossier (J9 8).
import "~/core/i18n/review";
import { useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
  Tabs,
  tabPanelProps,
} from "~/core/ui";
import { ReviewList } from "~/modules/reviews/components/ReviewList";
import {
  firstTab,
  type ReviewRow,
  type ReviewTab,
  reviewTabs,
  splitTabs,
  tabFromAddress,
  useMyReviews,
} from "~/modules/reviews/reviews";

export default function ReviewsPage() {
  const text = useText();
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const reviews = useMyReviews(ready?.orgId ?? null);
  const [params, setParams] = useSearchParams();

  const body = () => {
    if (reviews.isError) {
      return (
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void reviews.refetch()}
        />
      );
    }
    if (reviews.isPending) {
      return (
        <div aria-hidden="true" className="flex flex-col gap-4">
          <Skeleton shape="card" />
        </div>
      );
    }
    // my_reviews gives null only without a reader: nothing to show then.
    if (reviews.data === null) {
      return (
        <Card>
          <EmptyState title={text("common.error.notFound")} />
        </Card>
      );
    }
    const split = splitTabs(reviews.data);
    const active = tabFromAddress(params.get("tab")) ?? firstTab(split);
    return (
      <div className="flex flex-col gap-4">
        <Tabs
          tabs={reviewTabs.map((tab) => ({
            key: tab,
            label: text(`review.tab.${tab}` as const),
            // Only what waits gets a number: there is no total of what was given or received (J9 8).
            count:
              tab === "todo" && split.todo.length > 0
                ? split.todo.length
                : undefined,
          }))}
          active={active}
          onChange={(key) =>
            setParams(
              (current) => {
                const next = new URLSearchParams(current);
                next.set("tab", key);
                return next;
              },
              { replace: true, preventScrollReset: true },
            )
          }
        />
        <div {...tabPanelProps(active)} className="flex flex-col gap-4">
          {active === "received" && ready && (
            <ReceivedNotice
              kind={ready.kind}
              canHire={ready.canHostProjects}
              orgName={ready.name}
            />
          )}
          <TabRows rows={split[active]} tab={active} />
        </div>
      </div>
    );
  };

  return (
    <div data-page="reviews">
      <PageShell
        title={text("review.title")}
        primaryAction={null}
        width="content"
      >
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text("review.lead")}
            </p>
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("review.notDossier")}
            </p>
          </div>
          {body()}
        </div>
      </PageShell>
    </div>
  );
}

const emptyKeys = {
  todo: "review.empty.todo",
  given: "review.empty.given",
  received: "review.empty.received",
} as const;

function TabRows({ rows, tab }: { rows: ReviewRow[]; tab: ReviewTab }) {
  const text = useText();
  // An empty tab stands in the card where the list would be (redesign rule 10).
  return (
    <Card flush>
      {rows.length === 0 ? (
        <p
          data-review-empty={tab}
          className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary"
        >
          {text(emptyKeys[tab])}
        </p>
      ) : (
        <ReviewList rows={rows} tab={tab} />
      )}
    </Card>
  );
}

/**
 * Gekregen: for the company, that what zzp'ers write about it only it reads; for the zzp'er, that what he gets is
 * not on his passport unless he turns it on there (F1 10). A zzp'er who also hires gets both.
 */
function ReceivedNotice({
  kind,
  canHire,
  orgName,
}: {
  kind: string;
  canHire: boolean;
  orgName: string;
}) {
  const text = useText();
  const soleTrader = kind === "sole_trader";
  return (
    <>
      {soleTrader && (
        <InlineNotice
          title={text("review.passport")}
          action={
            <Button variant="secondary" size="sm" href={href("passport")}>
              {text("review.passport.link")}
            </Button>
          }
        />
      )}
      {(!soleTrader || canHire) && (
        <InlineNotice title={text("review.received.org", { orgName })} />
      )}
    </>
  );
}
