import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing } from "~/core/ui";
import { AuthPage, authLink } from "~/modules/auth/components/AuthPage";

/** During the pilot, without a valid invitation: the explanation and the way to the sign-up (C2 5, C3 5). */
export function PilotOnly({ page }: { page: string }) {
  const text = useText();
  return (
    <AuthPage page={page} title={text("auth.choose.pilot.title")} lead={text("auth.choose.pilot.body")}>
      <div data-pilot-only="" className="flex flex-col gap-5">
        <Button size="lg" variant="primary" block href={href("pilot")}>
          {text("site.cta.pilot")}
        </Button>
        <Link to={href("login")} className={cx(authLink, "self-start", focusRing)}>
          {text("auth.choose.hasAccount")}
        </Link>
      </div>
    </AuthPage>
  );
}
