// The empty passport (F1 5): what it is in three steps, and the first certificate.
import { useText } from "~/core/i18n/useText";
import { Button, Card } from "~/core/ui";

export function PassportEmpty({ onAdd }: { onAdd: () => void }) {
  const text = useText();
  return (
    <Card>
      <div className="flex flex-col gap-4" data-block="empty">
        <h2 className="m-0 text-[20px] font-semibold">{text("passport.empty.title")}</h2>
        <ol className="m-0 flex list-decimal flex-col gap-2 pl-5 text-[15px] text-text-secondary">
          <li>{text("passport.empty.1")}</li>
          <li>{text("passport.empty.2")}</li>
          <li>{text("passport.empty.3")}</li>
        </ol>
        <Button className="self-start" onClick={onAdd}>
          {text("passport.empty.action")}
        </Button>
      </div>
    </Card>
  );
}
