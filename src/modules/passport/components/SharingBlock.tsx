// Met wie ik mijn paspoort deel (F1 3). There can be no client in the network before M2; the list with a
// switch per client comes with the first step that makes connections (ARCHITECTUUR 3.57).
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";

export function SharingBlock() {
  const text = useText();
  return (
    <Card title={text("passport.sharing.title")}>
      <div className="flex flex-col gap-2" data-block="sharing">
        <p className="m-0 text-[15px] text-text-secondary">{text("passport.sharing.empty")}</p>
        <p className="m-0 text-[13px] text-text-secondary">{text("passport.sharing.never")}</p>
      </div>
    </Card>
  );
}
