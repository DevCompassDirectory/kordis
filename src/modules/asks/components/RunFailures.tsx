// Why a run did not go through, per person (J2 5, U.9e): a lapsed yes with Vraag opnieuw bij Uitvragen, and the
// free dossiers that are used up with the link to Modules en abonnement. Used after placing someone in Inplannen
// and after Laten weten. Never a price in the melding.
import "~/core/i18n/ask";
import { href } from "~/core/routing/paths";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice } from "~/core/ui";
import { approveErrorText, type RunOutcome } from "~/modules/asks/approve";

/** Per person that did not go through: why, as a notice. */
export function RunFailures({ outcome }: { outcome: RunOutcome }) {
  const text = useText();
  return (
    <>
      {outcome.failed.map((f) => {
        const t = approveErrorText(f.error, f.name);
        const lapsed = f.error.code === "conflict" && f.error.reason === "lapsed";
        const modules = "modulesLink" in t && t.modulesLink === true;
        return (
          <InlineNotice
            key={f.key || "all"}
            variant="alert"
            title={f.name ? `${f.name}: ${text(t.key, t.values)}` : text(t.key, t.values)}
            body={lapsed ? text("ask.approve.error.lapsed.hint", { name: f.name }) : undefined}
            action={
              modules ? (
                <Button size="sm" href={href("settingsModules")}>
                  {text("common.error.cannotHire.link")}
                </Button>
              ) : undefined
            }
          />
        );
      })}
    </>
  );
}
