import type { ReactNode } from "react";
import { Checkbox, cx, focusRing } from "~/core/ui";
import { authLink } from "~/modules/auth/components/AuthPage";

export interface AcceptFieldProps {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** The sentence next to the box (TEKSTEN-APP-M0, auth.register.accept). */
  label: string;
  error?: string;
  /** The texts the acceptance is about. They open in a new tab, so the form keeps what was typed. */
  links?: Array<{ href: string; label: string }>;
  /** A text without a page of its own, such as the pilot agreement, that folds open under the box. */
  extra?: ReactNode;
}

/** A box for an acceptance in C3, with the way to read what it is about (C3 3). */
export function AcceptField({ name, checked, onChange, label, error, links = [], extra }: AcceptFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Checkbox name={name} checked={checked} onChange={onChange}>
        {label}
      </Checkbox>
      {error && (
        <p role="alert" className="m-0 pl-[26px] text-[12px] leading-4 text-alert-fg">
          {error}
        </p>
      )}
      {links.length > 0 && (
        <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 pl-[26px] text-[14px] leading-[22px]">
          {links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener" className={cx(authLink, focusRing)}>
              {link.label}
            </a>
          ))}
        </p>
      )}
      {extra && <div className="pl-[26px]">{extra}</div>}
    </div>
  );
}
