import { cx } from "./focus";

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "size-5 text-[10px]", md: "size-8 text-[12px]", lg: "size-11 text-[15px]" };

/** The first letter of the first and the last word of a name. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const first = words[0]!.charAt(0);
  const last = words.length > 1 ? words.at(-1)!.charAt(0) : "";
  return (first + last).toLocaleUpperCase("nl");
}

/**
 * A photo, or the initials. The name always stands next to an avatar, so the avatar itself is
 * hidden from a screen reader (KORDIS-DESIGN 9.3).
 */
export function Avatar({ name, src, size = "md" }: AvatarProps) {
  const classes = cx("inline-grid flex-none place-items-center overflow-hidden rounded-full font-semibold", sizes[size]);
  if (src) return <img src={src} alt="" aria-hidden="true" className={cx(classes, "object-cover")} />;
  return (
    <span aria-hidden="true" className={cx(classes, "bg-interactive-subtle text-interactive-hover")}>
      {initials(name)}
    </span>
  );
}
