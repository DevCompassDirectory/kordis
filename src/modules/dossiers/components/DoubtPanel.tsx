import { useState } from "react";
import { useNavigate } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  ChoiceGroup,
  Field,
  Textarea,
  useToast,
} from "~/core/ui";
import {
  cancelBookingAfterDecision,
  type Decision,
  type Dossier,
  recordDecision,
  waysOut,
} from "~/modules/dossiers/dossier";

/**
 * Er is eerst een besluit nodig (E8 3.6, DOSSIER 4.6). The ways out, all the same size, each with what it
 * means, and Toch doorgaan next to them, never in red. Always a rationale. Kordis chooses nothing.
 */
export function DoubtPanel({
  dossier,
  onSaved,
}: {
  dossier: Dossier;
  onSaved: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const [choice, setChoice] = useState<Decision | null>(null);
  const [rationale, setRationale] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const name = dossier.personName;

  // Decided: the decision stands at Besluiten and Vastleggen is active top right, so nothing is said here again.
  // Who leads the project does not decide: that locking waits stands in the notice under the head (rule 10).
  if (dossier.proceeded || dossier.viewer !== "manager") return null;

  const options = [...waysOut(dossier.isChain), "proceed" as const].map(
    (value) => ({
      value,
      label: text(
        value === "proceed"
          ? "dossier.doubt.proceed"
          : `dossier.decision.${value}`,
      ),
      description:
        value === "proceed"
          ? text("dossier.doubt.proceed.body")
          : text(`dossier.decision.${value}.body`, { name }),
    }),
  );

  async function save() {
    if (!choice) return;
    if (!rationale.trim()) return setError(true);
    setBusy(true);
    const result = await recordDecision(dossier.id, choice, rationale);
    if (result !== "ok") {
      setBusy(false);
      if (result === "rationale_required") return setError(true);
      return toast.problem(text("common.state.failed.title"));
    }
    if (choice === "cancelled") {
      const cancelled = await cancelBookingAfterDecision(
        dossier.bookingId,
        rationale.trim(),
      );
      setBusy(false);
      if (!cancelled.ok)
        return toast.problem(text("common.state.failed.title"));
      toast.confirm(text("dossier.doubt.saved"));
      return void navigate(href("projectDossiers", { id: dossier.projectId }));
    }
    setBusy(false);
    toast.confirm(text("dossier.doubt.saved"));
    onSaved();
  }

  return (
    <div data-doubt="">
      <Card title={text("dossier.doubt.title")} as="h2" region>
        <div className="flex flex-col gap-4">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("dossier.doubt.lead")}
          </p>
          <Field label={text("dossier.doubt.choose")}>
            <ChoiceGroup
              name="dossier-decision"
              value={choice}
              onChange={setChoice}
              options={options}
            />
          </Field>
          {choice === "adjust" && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("dossier.doubt.adjust.note")}
            </p>
          )}
          {choice === "cancelled" && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("dossier.doubt.cancel.note")}
            </p>
          )}
          {choice && (
            <Field
              label={text("dossier.doubt.motivation")}
              error={error ? text("dossier.doubt.motivation.error") : undefined}
            >
              <Textarea
                name="dossier-decision-rationale"
                value={rationale}
                onChange={(value) => {
                  setRationale(value);
                  if (value.trim()) setError(false);
                }}
                rows={4}
              />
            </Field>
          )}
          {/* That locking waits for this stands under Vastleggen at the top of the page. */}
          <div>
            <Button
              loading={busy}
              disabled={!choice}
              onClick={() => void save()}
            >
              {text("dossier.doubt.save")}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
