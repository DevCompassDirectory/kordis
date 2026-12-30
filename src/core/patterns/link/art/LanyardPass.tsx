import { useText } from "~/core/i18n/useText";
import { SystemArt } from "~/core/patterns/system/art";

/**
 * A pass on a lanyard that hangs crooked from one corner, because the other hole tore (O.32b, version C of
 * proef/bezoeker/linkpagina-tekening.html). On a link that does not work, has expired, was revoked or is blocked.
 * It swings a little, only when the device allows motion.
 */
export function LanyardPass() {
  const text = useText();
  return (
    <SystemArt label={text("link.art.pass")} compact>
      <ellipse cx="190" cy="262" rx="110" ry="5" fill="var(--art-shadow)" />
      <g className="lanyard-pass-sway" strokeLinejoin="round">
        {/* the lanyard from above, the clip and the ring */}
        <path d="M150 0 L196 64 M250 0 L204 64" stroke="var(--text-primary)" strokeWidth="10" strokeLinecap="round" />
        <path d="M150 0 L196 64 M250 0 L204 64" stroke="var(--interactive)" strokeWidth="6" strokeLinecap="round" />
        <rect x="190" y="60" width="20" height="16" rx="4" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path d="M200 76 V92" stroke="var(--text-primary)" strokeWidth="2.5" />
        <circle cx="200" cy="96" r="5" fill="none" stroke="var(--text-primary)" strokeWidth="2.5" />
        {/* the pass, hanging from one corner: the other hole is torn */}
        <g transform="rotate(32 200 100)">
          <rect x="196" y="98" width="96" height="128" rx="10" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
          <rect x="196" y="98" width="96" height="24" rx="10" fill="var(--interactive)" stroke="var(--text-primary)" strokeWidth="2.5" />
          <rect x="197.5" y="112" width="93" height="10" fill="var(--interactive)" />
          <circle cx="206" cy="108" r="4" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2" />
          <path d="M276 104 l6 -5 l4 7 l-6 4" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2" />
          <rect x="212" y="134" width="30" height="36" rx="5" fill="var(--surface-tint)" stroke="var(--text-primary)" strokeWidth="2.5" />
          <circle cx="227" cy="148" r="7" fill="var(--art-accent)" />
          <path d="M215 168 C218 158 236 158 239 168" fill="var(--art-accent)" />
          <path d="M250 140 H280 M250 152 H274 M250 164 H278 M212 186 H278 M212 198 H262" stroke="var(--art-fill)" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
    </SystemArt>
  );
}
