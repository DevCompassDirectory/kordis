// Wat ik met wie heb afgesproken (F6 3.5). The standing agreements per client come with Mijn opdrachtgevers
// (F9); until then there are none, and the block says so.
import "~/core/i18n/ownTerms";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";

export function AgreedBlock() {
  const text = useText();
  return (
    <Card title={text("ownTerms.agreed.title")} as="h2">
      <div
        className="flex flex-col gap-2 text-[14px] leading-[22px]"
        data-block="agreed"
      >
        <p className="m-0 text-text-secondary">
          {text("ownTerms.agreed.lead")}
        </p>
        <p className="m-0">{text("ownTerms.agreed.empty")}</p>
      </div>
    </Card>
  );
}
