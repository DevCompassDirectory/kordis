// C2 Registreren, kiezen (step 0.5). During the pilot nobody chooses here: Kordis works by invitation,
// and the link of an invitation goes straight to C3 (C2 5).
import "~/core/i18n/auth";
import { Link } from "react-router";
import { registrationMode } from "~/core/auth/registration";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing } from "~/core/ui";
import { AuthPage, authLink } from "~/modules/auth/components/AuthPage";
import { PilotOnly } from "~/modules/auth/components/PilotOnly";
import { useSignedInRedirect } from "~/modules/auth/components/useSignedInRedirect";

const cards = [
  { key: "company", type: "bedrijf", items: ["1", "2", "3"] },
  { key: "worker", type: "zzp", items: ["1", "2", "3"] },
] as const;

export default function ChooseAccountPage() {
  const text = useText();
  useSignedInRedirect();
  if (registrationMode === "invite_only") return <PilotOnly page="C2" />;

  return (
    <AuthPage page="C2" title={text("auth.choose.title")} lead={text("auth.choose.lead")} wide>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div key={card.key} data-choice={card.key} className="flex flex-col gap-3 rounded-lg border border-border-default p-5">
            <h2 className="m-0 text-[17px] leading-6 font-semibold">{text(`auth.choose.${card.key}.title`)}</h2>
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text(`auth.choose.${card.key}.body`)}</p>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-[14px] leading-[22px]">
              {card.items.map((item) => (
                <li key={item}>{text(`auth.choose.${card.key}.${item}`)}</li>
              ))}
            </ul>
            <p className="m-0 mt-auto text-[14px] leading-[22px] font-medium">{text(`auth.choose.${card.key}.price`)}</p>
            <Button variant="primary" block href={href("registerForm", { type: card.type })}>
              {text(`auth.choose.${card.key}.title`)}
            </Button>
          </div>
        ))}
      </div>
      <p className="m-0 mt-5 text-[14px] leading-[22px] text-text-secondary">{text("auth.choose.crew")}</p>
      <p className="m-0 mt-6 border-t border-border-subtle pt-5 text-[14px] leading-[22px]">
        <Link to={href("login")} className={cx(authLink, focusRing)}>
          {text("auth.choose.hasAccount")}
        </Link>
      </p>
    </AuthPage>
  );
}
