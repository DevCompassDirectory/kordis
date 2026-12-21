// Mijn voorwaarden on the passport (F1 3): the sets in short, or the way to lay them down.
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { TermsSummary } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card } from "~/core/ui";
import type { OwnTermsSet } from "~/modules/passport/ownTerms";

export function TermsBlock({ sets }: { sets: OwnTermsSet[] }) {
  const text = useText();
  if (sets.length === 0) {
    return (
      <Card title={text("passport.terms.title")}>
        <div className="flex flex-col items-start gap-3" data-block="terms" data-empty="">
          <div className="flex flex-col gap-1">
            <p className="m-0 text-[15px] font-medium">{text("passport.terms.empty.title")}</p>
            <p className="m-0 text-[14px] text-text-secondary">{text("passport.terms.empty.body")}</p>
          </div>
          <Button size="sm" variant="secondary" href={href("ownTerms")}>
            {text("passport.terms.empty.action")}
          </Button>
        </div>
      </Card>
    );
  }
  return (
    <Card title={text("passport.terms.title")} action={<Button size="sm" variant="ghost" href={href("ownTerms")}>{text("passport.terms.open")}</Button>}>
      <ul className="m-0 flex list-none flex-col gap-3 p-0" data-block="terms">
        {sets.map((set) => (
          <li key={set.id} className="flex flex-col gap-1">
            <span className="text-[15px] font-medium">{set.name}</span>
            <TermsSummary terms={set.terms} density="headline" />
          </li>
        ))}
      </ul>
    </Card>
  );
}
