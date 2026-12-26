// Voorstellen bij klussen (E4.1, ARCHITECTUUR 3.68): what zzp'ers on this project proposed instead of the
// terms they were sent. The company goes akkoord, wijst af or stelt iets anders voor. After akkoord the
// zzp'er still accepts the job himself. The full tab Mensen comes with step 2.8. One card with the title in its
// header band and each proposal as a part of it (redesign rules 4 and 5); the answers are secondary, so the page
// keeps one primary button (rule 3).
import "~/core/i18n/jobs";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import {
  checkTerms,
  emptyTerms,
  TermsChanges,
  TermsForm,
  TermsSummary,
} from "~/core/patterns";
import type { TermsValues } from "~/core/patterns/types";
import {
  Button,
  Card,
  Field,
  InlineNotice,
  Textarea,
  useToast,
} from "~/core/ui";
import {
  fetchJobProposals,
  type JobProposal,
  proposeJobTerms,
  respondJobTerms,
} from "~/modules/jobs/jobs";

export function JobProposals({ projectId }: { projectId: string }) {
  const text = useText();
  const proposals = useQuery({
    queryKey: ["jobProposals", projectId],
    queryFn: () => fetchJobProposals(projectId),
  });
  if (!proposals.data || proposals.data.length === 0) return null;
  return (
    <div id="voorstellen" data-job-proposals="">
      <Card
        title={text("people.proposals.title")}
        count={proposals.data.length}
        as="h2"
        region
        flush
      >
        <ul className="m-0 list-none divide-y divide-border-subtle p-0">
          {proposals.data.map((p) => (
            <li key={p.proposalId}>
              <ProposalCard
                proposal={p}
                onDone={() => void proposals.refetch()}
              />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function ProposalCard({
  proposal,
  onDone,
}: {
  proposal: JobProposal;
  onDone: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState<"accept" | "decline" | "counter" | null>(
    null,
  );
  const [failed, setFailed] = useState<string | null>(null);
  const [countering, setCountering] = useState(false);
  const [terms, setTerms] = useState<TermsValues>(emptyTerms());
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const name = proposal.personName;
  const errors = tried ? checkTerms(terms, "counter_proposal") : {};

  async function answer(action: "accept" | "decline") {
    setFailed(null);
    setBusy(action);
    const result = await respondJobTerms(proposal.proposalId, action);
    setBusy(null);
    if (!result.ok)
      return setFailed(
        result.error.code === "conflict"
          ? text("agreement.turn")
          : text("common.error.generic"),
      );
    toast.confirm(
      text(
        action === "accept"
          ? "people.proposals.accepted"
          : "people.proposals.declined",
        { name },
      ),
    );
    onDone();
  }

  async function counter() {
    setTried(true);
    if (Object.keys(checkTerms(terms, "counter_proposal")).length > 0) return;
    setFailed(null);
    setBusy("counter");
    const result = await proposeJobTerms({
      bookingId: proposal.bookingId,
      terms,
      note,
    });
    setBusy(null);
    if (!result.ok)
      return setFailed(
        result.error.code === "conflict"
          ? text("agreement.turn")
          : text("common.error.generic"),
      );
    toast.confirm(text("people.proposals.sent", { name }));
    onDone();
  }

  return (
    <div
      data-job-proposal={proposal.proposalId}
      className="flex flex-col gap-4 px-4 py-4"
    >
      <h3 className="m-0 text-[14px] leading-5 font-semibold">
        {text("agreement.proposal.title", { name })}
      </h3>
      {proposal.previous && proposal.terms ? (
        <TermsChanges
          before={proposal.previous}
          after={proposal.terms}
          proposedBy={{ name }}
          proposedAt={proposal.createdAt}
          note={proposal.note ?? undefined}
        />
      ) : (
        // The part already says whose proposal it is: no second title De afspraken.
        proposal.terms && (
          <TermsSummary
            terms={proposal.terms}
            origin={{ kind: "job" }}
            heading={false}
          />
        )
      )}
      {failed && (
        <div role="alert">
          <InlineNotice variant="alert" title={failed} />
        </div>
      )}
      {countering ? (
        <div className="flex flex-col gap-4">
          <h4 className="m-0 text-[13px] leading-5 font-medium">
            {text("people.proposals.counter", { name })}
          </h4>
          <TermsForm
            value={terms}
            onChange={setTerms}
            context="counter_proposal"
            errors={errors}
          />
          <Field
            label={text("job.propose.note")}
            hint={text("job.propose.note.hint")}
          >
            <Textarea
              name={`job-counter-note-${proposal.proposalId}`}
              value={note}
              onChange={setNote}
              rows={3}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              loading={busy === "counter"}
              disabled={busy !== null}
              onClick={() => void counter()}
            >
              {text("job.propose.submit")}
            </Button>
            <Button
              variant="ghost"
              disabled={busy !== null}
              onClick={() => setCountering(false)}
            >
              {text("common.cancel")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            loading={busy === "accept"}
            disabled={busy !== null}
            onClick={() => void answer("accept")}
          >
            {text("agreement.proposal.accept")}
          </Button>
          <Button
            variant="secondary"
            disabled={busy !== null}
            onClick={() => setCountering(true)}
          >
            {text("agreement.proposal.counter")}
          </Button>
          <Button
            variant="ghost"
            loading={busy === "decline"}
            disabled={busy !== null}
            onClick={() => void answer("decline")}
          >
            {text("agreement.proposal.decline")}
          </Button>
        </div>
      )}
    </div>
  );
}
