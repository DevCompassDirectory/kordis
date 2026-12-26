import { useText } from "~/core/i18n/useText";
import { Button } from "./Button";
import { Dropdown, type DropdownProps } from "./Dropdown";

export interface SplitButtonProps {
  label: string;
  onClick: () => void;
  /** The other choices, behind the arrow. */
  items: DropdownProps["items"];
  disabled?: boolean;
}

/**
 * The main action with an arrow for the other choices, such as Project toevoegen (KORDIS-DESIGN 4.1 and
 * 11.3). Two buttons side by side: the arrow is a menu button with its own label for a screen reader.
 */
export function SplitButton({
  label,
  onClick,
  items,
  disabled = false,
}: SplitButtonProps) {
  const t = useText();
  return (
    <span className="inline-flex flex-none">
      <Button
        variant="primary"
        onClick={onClick}
        disabled={disabled}
        className="rounded-r-none"
      >
        {label}
      </Button>
      <Dropdown
        align="end"
        items={items}
        buttonClassName="inline-flex h-[34px] w-8 cursor-pointer items-center justify-center rounded-l-none rounded-r-md border-l border-l-on-interactive/30 bg-interactive text-on-interactive shadow-sm hover:bg-interactive-hover"
        trigger={
          <>
            <span className="sr-only">{t("common.more")}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </>
        }
      />
    </span>
  );
}
