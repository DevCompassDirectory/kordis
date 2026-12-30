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
      <div className="grid gap-4 @[34rem]:grid-cols-2">
        {cards.map((card) => (
          <div key={card.key} data-choice={card.key} className="flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-surface-ground p-5">
            <h2 className="m-0 text-[18px] leading-6 font-semibold tracking-[-0.01em]">{text(`auth.choose.${card.key}.title`)}</h2>
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text(`auth.choose.${card.key}.body`)}</p>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[14px] leading-[22px]">
              {card.items.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span aria-hidden className="mt-[9px] size-1.5 shrink-0 rounded-full bg-interactive" />
                  {text(`auth.choose.${card.key}.${item}`)}
                </li>
              ))}
            </ul>
            <p className="m-0 mt-auto pt-2 text-[15px] leading-[22px] font-semibold">{text(`auth.choose.${card.key}.price`)}</p>
            <Button size="lg" variant="primary" block href={href("registerForm", { type: card.type })}>
              {text(`auth.choose.${card.key}.title`)}
            </Button>
          </div>
        ))}
      </div>
      <p data-choose-crew className="m-0 mt-5 rounded-[12px] bg-surface-tint px-4 py-3.5 text-[14px] leading-[22px] text-text-secondary">
        {text("auth.choose.crew")}
      </p>
      <p className="m-0 mt-6 border-t border-border-subtle pt-5 text-[14px] leading-[22px]">
        <Link to={href("login")} className={cx(authLink, focusRing)}>
          {text("auth.choose.hasAccount")}
        </Link>
      </p>
    </AuthPage>
  );
}
