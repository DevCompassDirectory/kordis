// The empty passport of a sole trader (F1 5): what it is in three steps, and the first certificate. The
// button here is the one handling of the page while the passport is empty (rule 3).
import { useText } from "~/core/i18n/useText";
import { Button, Card } from "~/core/ui";

export function PassportEmpty({ onAdd }: { onAdd: () => void }) {
  const text = useText();
  return (
    <Card title={text("passport.empty.title")} as="h2">
      <div className="flex flex-col items-start gap-4" data-block="empty">
        <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-[14px] leading-[22px] text-text-secondary">
          <li>{text("passport.empty.1")}</li>
          <li>{text("passport.empty.2")}</li>
          <li>{text("passport.empty.3")}</li>
        </ol>
        <Button variant="primary" onClick={onAdd}>
          {text("passport.empty.action")}
        </Button>
      </div>
    </Card>
  );
}
