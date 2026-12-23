import { useText } from "~/core/i18n/useText";
import { Button, EmptyState } from "~/core/ui";

export interface FilteredEmptyProps {
  onReset: () => void;
}

/**
 * Empty after filtering (COMPONENTS 6.1), next to every FilterBar. One text for every list: the TEKSTEN
 * documents have no text per subject, so the subject of COMPONENTS 4.12 is not a prop.
 */
export function FilteredEmpty({ onReset }: FilteredEmptyProps) {
  const text = useText();
  return (
    <EmptyState
      title={text("common.state.filtered.title")}
      action={
        <Button variant="secondary" onClick={onReset}>
          {text("common.state.filtered.reset")}
        </Button>
      }
    />
  );
}
