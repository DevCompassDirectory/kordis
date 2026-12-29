import { Reveal } from "./Reveal";
import { siteWrap } from "./Section";

/**
 * Jij beoordeelt. Kordis legt vast. A dark band between the planning and the dossier (O.17b): it marks the
 * turn from asking and planning to setting down, with the promise of what Kordis does and does not do.
 */
export function VowBand({ title, body }: { title: string; body: string }) {
  return (
    <section data-vow="" aria-labelledby="vow-title" className="bg-ink py-[clamp(4rem,9vw,7.5rem)] text-ink-text">
      <Reveal className={`${siteWrap} text-center`}>
        <h2 id="vow-title" className="m-0 mx-auto max-w-[18ch] text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.06] font-semibold tracking-[-0.028em] text-balance">
          {title}
        </h2>
        <p className="m-0 mx-auto mt-5 max-w-[56ch] text-[clamp(1.02rem,1.25vw,1.18rem)] leading-[1.6] text-ink-muted">{body}</p>
      </Reveal>
    </section>
  );
}
