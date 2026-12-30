import { useText } from "~/core/i18n/useText";
import { MiniBoard } from "~/site/examples/MiniBoard";

/**
 * The right half beside the pages of logging in (O.30, version A of the proef): a Tint plane with the
 * line of the footer and the Planbord of the site, running past the edge. Only on a wide screen; it is
 * decoration, so a screen reader skips the board.
 */
export function AuthAside() {
  const text = useText();
  return (
    <aside data-auth-aside className="relative hidden flex-col justify-center overflow-hidden rounded-[22px] bg-surface-tint py-14 pl-12 lg:flex">
      <p className="m-0 mb-8 max-w-[15em] text-[30px] leading-[1.15] font-semibold tracking-[-0.022em] text-balance">{text("site.footer.tagline")}</p>
      <div className="-mb-[72px] w-[720px] flex-none origin-top-left scale-[0.8] [&_[data-board-inner]]:min-w-0">
        <MiniBoard decorative />
      </div>
    </aside>
  );
}
