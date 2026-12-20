import type { LucideIcon } from "lucide-react";
import { cx } from "~/core/ui";

/**
 * A drawn picture for an article: its icon in a circle, on a field of dots with a few shapes around it.
 * Drawn in code, as all pictures of the site (COMPONENTS 7.2). Only brand and neutral colours: green and
 * orange belong to the outcome of a dossier. The shapes move with the address, so each article has its own.
 */
export function ArticleCover({ icon: Icon, seed, size = "card" }: { icon: LucideIcon; seed: string; size?: "card" | "large" }) {
  const n = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);
  const pick = (values: number[], shift: number) => values[(n >> shift) % values.length]!;
  const large = size === "large";
  return (
    <div
      aria-hidden="true"
      data-article-cover=""
      className={cx(
        "relative isolate overflow-hidden rounded-lg border border-border-subtle bg-interactive-subtle",
        large ? "aspect-[4/3] w-full" : "aspect-[16/9] w-full",
      )}
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(var(--border-default)_1px,transparent_1px)] [background-size:16px_16px] opacity-60" />
      <div
        className="absolute -z-10 rounded-full bg-interactive opacity-15 blur-2xl"
        style={{
          width: "55%",
          height: "75%",
          left: `${pick([5, 30, 50], 1)}%`,
          top: `${pick([-20, 10, 30], 3)}%`,
        }}
      />
      <div
        className="absolute rounded-md border border-border-default bg-surface-raised shadow-sm"
        style={{
          width: "34%",
          height: "26%",
          left: `${pick([6, 10, 58], 2)}%`,
          top: `${pick([12, 58, 64], 4)}%`,
          rotate: `${pick([-6, -3, 4], 5)}deg`,
        }}
      >
        <div className="m-[10%] h-[14%] w-1/2 rounded-full bg-border-strong" />
        <div className="mx-[10%] h-[12%] w-3/4 rounded-full bg-border-default" />
      </div>
      <div
        className="absolute rounded-full border-2 border-dashed border-interactive opacity-40"
        style={{
          width: "20%",
          aspectRatio: "1",
          left: `${pick([70, 74, 12], 6)}%`,
          top: `${pick([8, 60, 14], 7)}%`,
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={cx("flex items-center justify-center rounded-full bg-interactive text-on-interactive shadow-md", large ? "size-24" : "size-14")}
        >
          <Icon className={large ? "size-11" : "size-7"} strokeWidth={1.75} />
        </span>
      </div>
    </div>
  );
}
