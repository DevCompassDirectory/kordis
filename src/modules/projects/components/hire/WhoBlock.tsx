// Blok 1 Wie (E6 3): a search over the own network, or an e-mail address of someone who is not in it.
// There is no search over all users of Kordis (E6 8). The people of the network are rows from edge to edge, each
// with Kiezen, as in Wie kan er nog. After choosing: the person with his avatar, and when he shares his passport
// whether his intake holds. Which standing agreement applies stands in De afspraken and the summary, not here as
// well (rule 10).
import { useState } from "react";
import { formatDay, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Avatar,
  Button,
  Card,
  Field,
  InlineNotice,
  List,
  ListRow,
  TextInput,
} from "~/core/ui";
import {
  type Candidate,
  isEmail,
  overlaps,
  type Who,
} from "~/modules/projects/hire";

export function WhoBlock({
  candidates,
  who,
  onChange,
  startsOn,
  endsOn,
  error,
}: {
  candidates: Candidate[];
  who: Who | null;
  onChange: (who: Who | null) => void;
  startsOn: string | null;
  endsOn: string | null;
  error?: string;
}) {
  const text = useText();
  const [query, setQuery] = useState("");
  const chosen =
    who?.kind === "connection"
      ? (candidates.find((c) => c.connectionId === who.connectionId) ?? null)
      : null;

  if (who) {
    return (
      <Card
        title={text("hire.who.title")}
        action={
          <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
            {text("hire.who.change")}
          </Button>
        }
      >
        <div data-who={who.kind} className="flex flex-col gap-4">
          {chosen ? (
            <ChosenCandidate
              candidate={chosen}
              startsOn={startsOn}
              endsOn={endsOn}
            />
          ) : who.kind === "email" ? (
            <>
              <div className="flex items-center gap-3">
                <Avatar name={who.name || who.email} size="md" tone="sky" />
                <p className="m-0 min-w-0 text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">
                  {who.email}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={text("hire.who.name")} optional>
                  <TextInput
                    name="hire-name"
                    value={who.name}
                    onChange={(name) => onChange({ ...who, name })}
                  />
                </Field>
              </div>
              <p className="m-0 text-[13px] leading-5 text-text-secondary">
                {text("hire.who.noAccount", { email: who.email })}
              </p>
            </>
          ) : null}
          {error && <InlineNotice variant="alert" title={error} />}
        </div>
      </Card>
    );
  }

  const q = query.trim().toLowerCase();
  const matches =
    q === ""
      ? candidates
      : candidates.filter((c) =>
          [c.personName, c.businessName, c.email].some((v) =>
            v?.toLowerCase().includes(q),
          ),
        );
  const known = candidates.find((c) => c.email?.toLowerCase() === q);
  const none = q !== "" && matches.length === 0 && !isEmail(q);
  const invite = isEmail(q) && !known;
  return (
    <Card title={text("hire.who.title")} flush>
      <div data-who="search" className="flex flex-col">
        <div className="flex flex-col gap-3 p-4">
          <Field
            label={text("hire.who.search")}
            hint={text("hire.who.searchNote")}
            error={error}
          >
            <TextInput
              name="hire-search"
              value={query}
              onChange={setQuery}
              autoComplete="off"
            />
          </Field>
          {none && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("hire.who.none")}
            </p>
          )}
          {invite && (
            <div>
              <Button
                variant="secondary"
                onClick={() => onChange({ kind: "email", email: q, name: "" })}
              >
                {text("hire.who.new", { email: q })}
              </Button>
            </div>
          )}
        </div>
        {matches.length > 0 && (
          <div className="border-t border-border-subtle">
            <List bare columns={["minmax(0,1fr)", "auto"]}>
              {matches.slice(0, 8).map((c) => (
                <ListRow
                  key={c.connectionId}
                  lead={<Avatar name={c.personName} size="md" tone="sky" />}
                  primary={
                    <span
                      data-candidate={c.connectionId}
                      className="block min-w-0"
                    >
                      <span className="block truncate text-[14px] leading-5 font-medium">
                        {c.personName}
                      </span>
                      {(c.businessName || c.email) && (
                        <span className="block text-[12px] leading-[18px] font-normal text-text-muted [overflow-wrap:anywhere]">
                          {[c.businessName, c.email]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </span>
                  }
                  trailing={
                    <Button
                      size="sm"
                      onClick={() =>
                        onChange({
                          kind: "connection",
                          connectionId: c.connectionId,
                        })
                      }
                    >
                      <span aria-hidden="true">
                        {text("team.whoCan.choose")}
                      </span>
                      <span className="sr-only">
                        {text("team.whoCan.chooseName", { name: c.personName })}
                      </span>
                    </Button>
                  }
                />
              ))}
            </List>
          </div>
        )}
      </div>
    </Card>
  );
}

function ChosenCandidate({
  candidate,
  startsOn,
  endsOn,
}: {
  candidate: Candidate;
  startsOn: string | null;
  endsOn: string | null;
}) {
  const text = useText();
  const intakeValid =
    candidate.intakeValidUntil !== null &&
    candidate.intakeValidUntil >= today();
  return (
    <div
      data-candidate-chosen={candidate.connectionId}
      className="flex flex-col gap-3"
    >
      {/* The person as in every row of people, the facts under his name. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
        <Avatar name={candidate.personName} size="md" tone="sky" />
        <div className="min-w-0 self-center">
          <p className="m-0 text-[14px] leading-5 font-medium">
            {candidate.personName}
          </p>
          {(candidate.businessName || candidate.email) && (
            <p className="m-0 text-[12px] leading-[18px] text-text-muted [overflow-wrap:anywhere]">
              {[candidate.businessName, candidate.email]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
        {candidate.sharesPassport && (
          // The line breaks between its two parts, never inside the date (rule 8).
          <p
            data-intake=""
            className="col-start-2 m-0 text-[13px] leading-5 text-text-secondary"
          >
            <span className="whitespace-nowrap">{text("hire.who.shares")}</span>
            {" · "}
            <span className="whitespace-nowrap">
              {intakeValid
                ? text("hire.who.intake.valid", {
                    date: formatDay(candidate.intakeValidUntil!),
                  })
                : text("hire.who.intake.missing")}
            </span>
          </p>
        )}
      </div>
      {candidate.state === "ended" && (
        <InlineNotice
          title={text("hire.who.ended", { name: candidate.personName })}
        />
      )}
      {overlaps(candidate, startsOn, endsOn) && (
        <InlineNotice
          title={text("hire.who.already", { name: candidate.personName })}
        />
      )}
    </div>
  );
}
