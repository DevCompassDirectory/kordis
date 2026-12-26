// F6 Mijn voorwaarden on /paspoort/voorwaarden (step 1.4, ARCHITECTUUR 3.60). For a sole trader: the
// route sits behind SoleTraderLayout. His own price and terms in sets, each with a name. Kordis fills in
// nothing. Saving makes a new version; what was offered or agreed keeps pointing to the old one.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { learnTitle } from "~/core/content/learnIndex";
import { today } from "~/core/i18n/format";
import "~/core/i18n/ownTerms";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import {
  checkTerms,
  emptyTerms,
  TermsForm,
  type TermsErrors,
} from "~/core/patterns";
import type { TermsValues } from "~/core/patterns/types";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  Field,
  InlineNotice,
  Skeleton,
  TextInput,
  useToast,
} from "~/core/ui";
import { AgreedBlock } from "~/modules/passport/components/AgreedBlock";
import { OwnTermsSets } from "~/modules/passport/components/OwnTermsSets";
import {
  fetchOffered,
  fetchOwnTerms,
  fetchPresumption,
  type OwnTermsSet,
  removeOwnTerms,
  saveOwnTerms,
} from "~/modules/passport/ownTerms";

interface Draft {
  /** Null for a new set. */
  id: string | null;
  name: string;
  terms: TermsValues;
}

const draftOf = (set: OwnTermsSet | undefined): Draft =>
  set
    ? { id: set.id, name: set.name, terms: set.terms }
    : { id: null, name: "", terms: emptyTerms() };

/** Puts the first field with a problem in view and gives it focus. */
function focusFirstProblem(form: HTMLFormElement | null) {
  const field = form?.querySelector<HTMLElement>("[aria-invalid=true]");
  field?.scrollIntoView?.({ block: "center", behavior: "smooth" });
  field?.focus({ preventScroll: true });
}

function SetEditor({
  orgId,
  draft,
  setDraft,
  sets,
  onSaved,
  onRemoved,
}: {
  orgId: string;
  draft: Draft;
  setDraft: (draft: Draft) => void;
  sets: OwnTermsSet[];
  onSaved: () => void;
  onRemoved: () => void;
}) {
  const text = useText();
  const day = today();
  const presumption = useQuery({
    queryKey: ["presumption", day],
    queryFn: () => fetchPresumption(day),
    staleTime: 60 * 60 * 1000,
  });
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [removing, setRemoving] = useState<{ offered: boolean } | null>(null);
  const [form, setForm] = useState<HTMLFormElement | null>(null);

  const termsErrors: TermsErrors = tried
    ? checkTerms(draft.terms, "own_terms")
    : {};
  const nameError =
    tried && draft.name.trim() === ""
      ? text("ownTerms.set.name.error")
      : undefined;
  const existing = sets.find((set) => set.id === draft.id);

  async function save() {
    setTried(true);
    setFailed(false);
    if (
      draft.name.trim() === "" ||
      Object.keys(checkTerms(draft.terms, "own_terms")).length > 0
    ) {
      // Wait a frame, so the errors are on the page before the focus moves.
      requestAnimationFrame(() => focusFirstProblem(form));
      return;
    }
    setSaving(true);
    const result = await saveOwnTerms(
      orgId,
      draft.id,
      draft.name.trim(),
      draft.terms,
    ).catch(() => null);
    setSaving(false);
    if (result?.outcome === "ok") onSaved();
    else setFailed(true);
  }

  async function askRemove() {
    if (!draft.id) return;
    const offered = await fetchOffered(draft.id).catch(() => null);
    if (offered === null) setFailed(true);
    else setRemoving({ offered });
  }

  async function remove() {
    if (!draft.id) return;
    const outcome = await removeOwnTerms(draft.id).catch(() => null);
    setRemoving(null);
    if (outcome === "deleted" || outcome === "archived") onRemoved();
    else setFailed(true);
  }

  return (
    <Card title={existing ? existing.name : text("ownTerms.set.new")} as="h2">
      <form
        ref={setForm}
        noValidate
        data-form="own-terms"
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={text("ownTerms.set.name")}
            hint={text("ownTerms.set.name.hint")}
            error={nameError}
          >
            <TextInput
              name="name"
              value={draft.name}
              onChange={(name) => setDraft({ ...draft, name })}
            />
          </Field>
        </div>
        <TermsForm
          value={draft.terms}
          onChange={(terms) => setDraft({ ...draft, terms })}
          context="own_terms"
          preview
          errors={termsErrors}
          presumption={presumption.data}
          presumptionMore={
            learnTitle("rechtsvermoeden") ? (
              // In a new tab, so what was typed stays (COMPONENTS 4.12).
              <a
                href={href("blogPost", { slug: "rechtsvermoeden" })}
                target="_blank"
                rel="noopener"
                className="underline underline-offset-2"
              >
                {text("terms.presumption.more")}
              </a>
            ) : undefined
          }
        />
        {failed && (
          <InlineNotice
            variant="alert"
            title={text("common.state.failed.body")}
          />
        )}
        {/* Opslaan is the step of the form; Verwijderen stands apart on the other end. */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
          <Button type="submit" variant="primary" loading={saving}>
            {text("ownTerms.set.save")}
          </Button>
          {existing && (
            <Button variant="ghost" onClick={() => void askRemove()}>
              {text("ownTerms.set.delete")}
            </Button>
          )}
        </div>
      </form>
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={text("ownTerms.set.delete.title", {
          name: existing?.name ?? "",
        })}
        body={
          removing?.offered
            ? text("ownTerms.set.delete.archived")
            : text("ownTerms.set.delete.body")
        }
        confirmVerb={text("ownTerms.set.delete")}
        variant="danger"
        onConfirm={remove}
      />
    </Card>
  );
}

export default function OwnTermsPage() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const sets = useQuery({
    queryKey: ["ownTerms", orgId],
    queryFn: () => fetchOwnTerms(orgId!),
    enabled: orgId !== null,
  });
  // The set in the form: the first one, until another is chosen or a new one is added.
  const [chosen, setChosen] = useState<Draft | null>(null);
  const draft = chosen ?? draftOf(sets.data?.[0]);

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: ["ownTerms", orgId] });
  }

  return (
    <div data-page="own-terms">
      <PageShell
        title={text("ownTerms.title")}
        primaryAction={null}
        back={{ label: text("passport.title"), href: href("passport") }}
        width="wide"
      >
        {sets.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void sets.refetch()}
          />
        ) : !sets.data || !orgId ? (
          <Skeleton shape="card" count={2} />
        ) : (
          <div className="flex flex-col gap-4">
            {sets.data.length === 0 ? (
              <Card title={text("ownTerms.empty.title")} as="h2">
                <p
                  className="m-0 text-[14px] leading-[22px] text-text-secondary"
                  data-block="own-terms-empty"
                >
                  {text("ownTerms.empty.body")}
                </p>
              </Card>
            ) : (
              <OwnTermsSets
                sets={sets.data}
                selected={draft.id}
                onSelect={(id) =>
                  setChosen(draftOf(sets.data.find((set) => set.id === id)))
                }
                onAdd={() => setChosen(draftOf(undefined))}
              />
            )}
            <SetEditor
              key={draft.id ?? "new"}
              orgId={orgId}
              draft={draft}
              setDraft={setChosen}
              sets={sets.data}
              onSaved={() => {
                toast.confirm(text("ownTerms.set.saved"));
                refresh();
                navigate(href("passport"));
              }}
              onRemoved={() => {
                setChosen(null);
                refresh();
              }}
            />
            <AgreedBlock />
          </div>
        )}
      </PageShell>
    </div>
  );
}
