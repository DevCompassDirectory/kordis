import { Avatar, cx } from "~/core/ui";
import type { PartyRef } from "~/core/patterns/types";

export interface PartyLineProps {
  party: PartyRef;
  size?: "sm" | "md";
}

/**
 * An avatar, the name, and the company with the city (COMPONENTS 4.3). What the card does not
 * give is not there: no dash and nothing hidden.
 */
export function PartyLine({ party, size = "md" }: PartyLineProps) {
  const detail = [party.orgName, party.city].filter(Boolean).join(", ");
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <Avatar
        name={party.name}
        src={party.avatarUrl}
        size={size === "sm" ? "sm" : "md"}
      />
      <span className="min-w-0">
        <span
          className={cx(
            "block truncate font-medium",
            size === "sm"
              ? "text-[13px] leading-[18px]"
              : "text-[14px] leading-5",
          )}
        >
          {party.name}
        </span>
        {detail && (
          <span className="block truncate text-[12px] leading-4 text-text-muted">
            {detail}
          </span>
        )}
      </span>
    </span>
  );
}
