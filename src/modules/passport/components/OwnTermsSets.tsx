// Mijn sets (F6 3.4): every set with its own name and its price in short. Choosing one opens it in the form.
import "~/core/i18n/ownTerms";
import { useText } from "~/core/i18n/useText";
import { TermsSummary } from "~/core/patterns";
import { Button, Card, cx, focusRing } from "~/core/ui";
import type { OwnTermsSet } from "~/modules/passport/ownTerms";

export interface OwnTermsSetsProps {
  sets: OwnTermsSet[];
  /** The set in the form; null for a new one. */
  selected: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
}

export function OwnTermsSets({
  sets,
  selected,
  onSelect,
  onAdd,
}: OwnTermsSetsProps) {
  const text = useText();
  return (
    <Card
      title={text("ownTerms.sets.title")}
      count={sets.length}
      as="h2"
      action={
        <Button size="sm" variant="secondary" onClick={onAdd}>
          {text("ownTerms.set.add")}
        </Button>
      }
    >
      <div className="flex flex-col gap-3" data-block="own-terms-sets">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("ownTerms.sets.lead")}
        </p>
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
          {sets.map((set) => (
            <li key={set.id}>
              <button
                type="button"
                onClick={() => onSelect(set.id)}
                aria-pressed={selected === set.id}
                data-set={set.name}
                className={cx(
                  "flex w-full flex-col gap-1.5 rounded-md border px-3.5 py-3 text-left",
                  selected === set.id
                    ? "border-interactive bg-interactive-subtle"
                    : "border-border-subtle bg-surface hover:border-border-default",
                  focusRing,
                )}
              >
                <span className="text-[14px] leading-5 font-medium">
                  {set.name}
                </span>
                <TermsSummary terms={set.terms} density="headline" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
