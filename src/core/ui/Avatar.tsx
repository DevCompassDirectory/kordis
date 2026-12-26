import { cx } from "./focus";

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  /** The accent of the initials (DESIGN 4.13). Never says anything about the person. */
  tone?: "pink" | "sky" | "lila";
}

const tones = {
  pink: "bg-accent-pink-bg text-accent-pink-fg",
  sky: "bg-accent-sky-bg text-accent-sky-fg",
  lila: "bg-accent-lila-bg text-accent-lila-fg",
};
const sizes = {
  sm: "size-5 text-[10px]",
  md: "size-7 text-[11px]",
  lg: "size-10 text-[14px]",
};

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
export function Avatar({ name, src, size = "md", tone = "pink" }: AvatarProps) {
  const classes = cx(
    "inline-grid flex-none place-items-center overflow-hidden rounded-full font-semibold",
    sizes[size],
  );
  if (src)
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className={cx(classes, "object-cover")}
      />
    );
  return (
    <span aria-hidden="true" className={cx(classes, tones[tone])}>
      {initials(name)}
    </span>
  );
}
