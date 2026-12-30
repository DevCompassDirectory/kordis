import type { LucideIcon } from "lucide-react";
import { cx } from "~/core/ui";

/**
 * A drawn picture for a post without an example from the app: its icon in a circle beside two calm cards,
 * in purple and grey only (O.27). No glow and no blur. Drawn in code, as all pictures of the site (COMPONENTS
 * 7.2). Green and orange belong to the outcome of a dossier. The cards move with the address.
 */
export function ArticleCover({ icon: Icon, seed, size = "card" }: { icon: LucideIcon; seed: string; size?: "card" | "large" }) {
  const n = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);
  const pick = (values: number[], shift: number) => values[(n >> shift) % values.length]!;
  const large = size === "large";
  const card = "absolute rounded-lg border border-border-subtle bg-surface-raised";
  const bar = "rounded-full bg-border-default";
  return (
    <div
      aria-hidden="true"
      data-article-cover=""
      className={cx("relative isolate w-full overflow-hidden rounded-xl bg-surface-tint-strong", large ? "aspect-[4/3]" : "aspect-[16/9]")}
    >
      <div className={card} style={{ width: "46%", height: "36%", left: `${pick([8, 12, 16], 1)}%`, top: `${pick([14, 18, 22], 2)}%` }}>
        <div className={cx(bar, "mx-[9%] mt-[11%] h-[11%] w-[48%] bg-border-strong")} />
        <div className={cx(bar, "mx-[9%] mt-[7%] h-[9%] w-[72%]")} />
        <div className={cx(bar, "mx-[9%] mt-[5%] h-[9%] w-[60%]")} />
      </div>
      <div className={card} style={{ width: "40%", height: "30%", right: `${pick([8, 12, 16], 3)}%`, bottom: `${pick([12, 16, 20], 4)}%` }}>
        <div className={cx(bar, "mx-[10%] mt-[12%] h-[11%] w-[56%]")} />
        <div className={cx(bar, "mx-[10%] mt-[7%] h-[11%] w-[38%] bg-interactive-subtle")} />
      </div>
      <span
        className={cx("absolute flex items-center justify-center rounded-full bg-interactive text-on-interactive", large ? "size-20" : "size-12")}
        style={{ left: `${pick([52, 56, 60], 5)}%`, top: `${pick([18, 22, 26], 6)}%` }}
      >
        <Icon className={large ? "size-9" : "size-6"} strokeWidth={1.75} />
      </span>
    </div>
  );
}
