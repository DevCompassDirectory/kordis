import { Lock } from "lucide-react";
import { type CSSProperties, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { useSeq } from "~/site/blocks/play";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { proof, record } from "./fixtures";

const keys = {
  locked: "site.core.locked.locked",
  sent: "site.core.locked.sent",
  signed: "site.core.locked.signed",
  proof: "site.core.locked.proof",
} as const;

/**
 * Vastgelegd is vastgelegd (O.19, after Zaro on Mobbin): what happened with the dossier of Sven de Vries, as
 * a line of moments that builds up when it comes into view and ends with the lock. Nothing on it can change.
 */
export function LockedRecord() {
  const text = useText();
  const ref = useRef<HTMLOListElement>(null);
  const seq = useSeq(ref);
  return (
    <section data-locked="" aria-labelledby="locked-title" className="border-t border-border-subtle py-14 md:py-16">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
        <div className="min-w-0">
          <h3 id="locked-title" className="m-0 text-[clamp(24px,2.6vw,30px)] leading-[1.18] font-[650] tracking-[-0.02em] text-balance">
            {text("site.core.locked.title")}
          </h3>
          <p className="m-0 mt-4 max-w-[46ch] text-[16px] leading-[1.65] text-text-secondary">{text("site.core.locked.body")}</p>
        </div>
        <SiteWindow title={text("site.core.bundle.file", { name: proof.who })} label={text("site.core.locked.label")}>
          <ol ref={ref} data-seq={seq} className="relative m-0 list-none p-0 before:absolute before:top-3 before:bottom-3 before:left-[7px] before:w-px before:bg-border-subtle">
            {record.map((moment, index) => (
              <li key={moment.key} data-moment={moment.key} className="relative pb-4 pl-7" style={{ "--i": index } as CSSProperties}>
                <span aria-hidden="true" className="absolute top-[5px] left-0 size-[15px] rounded-full border-2 border-interactive bg-surface" />
                <b className="block font-semibold">{text(keys[moment.key], { name: proof.who })}</b>
                <small className="block text-[12px] text-text-muted">{"by" in moment ? `${moment.when} · ${moment.by}` : moment.when}</small>
              </li>
            ))}
            <li data-moment="end" className="relative pl-7" style={{ "--i": record.length } as CSSProperties}>
              <span aria-hidden="true" className="absolute top-0 left-[-3px] grid size-[21px] place-items-center rounded-full bg-interactive text-on-interactive">
                <Lock size={11} strokeWidth={2.4} />
              </span>
              <b className={cx("block font-semibold text-interactive")}>{text("site.core.locked.end")}</b>
            </li>
          </ol>
        </SiteWindow>
      </div>
    </section>
  );
}
