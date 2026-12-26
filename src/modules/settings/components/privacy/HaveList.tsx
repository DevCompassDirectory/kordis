// Wat Kordis van je heeft (H7 3.1): a short list per kind, with the link to the privacy statement (B2).
import "~/core/i18n/privacy";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { linkClass } from "~/modules/settings/components/privacy/linkClass";

const items = [
  "privacy.have.account",
  "privacy.have.org",
  "privacy.have.passport",
  "privacy.have.jobs",
] as const;

export function HaveList() {
  const text = useText();
  return (
    <div className="flex flex-col gap-3">
      <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-[14px] leading-[22px]">
        {items.map((key) => (
          <li key={key}>{text(key)}</li>
        ))}
      </ul>
      <a href={href("privacy")} className={linkClass}>
        {text("privacy.have.more")}
      </a>
    </div>
  );
}
