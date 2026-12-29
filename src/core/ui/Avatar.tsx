import { cx } from "./focus";

export interface AvatarProps {
  /** The name of the person, or for shape open the text the open place stands for. */
  name: string;
  src?: string | null;
  /** The fixed sizes of E (O.6): sm 22, md 28, lg 32, xl 52, bar 30 for the top bar. A module sets no size of its own. */
  size?: "sm" | "md" | "lg" | "xl" | "bar";
  /** Open is a dashed circle for an open place, without initials. */
  shape?: "person" | "open";
}

const sizes = {
  sm: "size-[22px] text-[10px]",
  md: "size-7 text-[11px]",
  bar: "size-[30px] text-[11.5px]",
  lg: "size-8 text-[12px]",
  xl: "size-[52px] text-[17px]",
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
 * A photo, or the initials in tint with purple letters, the same for everyone: an avatar says nothing about the
 * person (KORDIS-DESIGN 4.13, O.6). The name always stands next to it, so it is hidden from a screen reader (9.3).
 */
export function Avatar({ name, src, size = "md", shape = "person" }: AvatarProps) {
  const classes = cx(
    "inline-grid flex-none place-items-center overflow-hidden rounded-full font-semibold",
    sizes[size],
  );
  if (shape === "open")
    return <span aria-hidden="true" data-avatar="open" className={cx(classes, "border-[1.5px] border-dashed border-border-strong bg-transparent")} />;
  if (src)
    return <img src={src} alt="" aria-hidden="true" className={cx(classes, "object-cover")} />;
  return (
    <span aria-hidden="true" className={cx(classes, "bg-surface-tint text-interactive")}>
      {initials(name)}
    </span>
  );
}
