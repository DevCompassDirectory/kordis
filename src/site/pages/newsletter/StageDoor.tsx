import { SystemArt } from "~/core/patterns/system/art";
import { useText } from "~/core/i18n/useText";

export type StageDoorState = "confirm" | "confirmed" | "unsubscribed";

/**
 * The back door of a venue with a letterbox, on the two pages of the newsletter (D6, D7, O.31), in the lines
 * of the system pages. Confirming: a letter drops into the letterbox (only when the device allows motion).
 * Confirmed: the letter is in. Unsubscribed: the lamp above the door is off and the letter lies beside it.
 */
export function StageDoor({ state }: { state: StageDoorState }) {
  const text = useText();
  const off = state === "unsubscribed";
  return (
    <SystemArt label={text(off ? "site.newsletter.art.unsubscribe" : "site.newsletter.art.confirm")}>
      <g data-stage-door={state} strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="200" cy="236" rx="150" ry="7" fill="var(--art-shadow)" />
        <line x1="30" y1="232" x2="370" y2="232" stroke="var(--border-subtle)" strokeWidth="2" />
        {/* the wall, in bricks of tint */}
        <rect x="96" y="30" width="208" height="202" fill="var(--surface-tint)" stroke="var(--border-tint)" strokeWidth="2" />
        <path d="M96 70 H304 M96 110 H304 M96 150 H304 M96 190 H304" stroke="var(--border-tint)" strokeWidth="1.5" />
        {/* the door with two panels, the handle and a sign */}
        <rect x="146" y="72" width="108" height="160" rx="3" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <rect x="156" y="84" width="88" height="62" rx="2" fill="none" stroke="var(--text-primary)" strokeWidth="1.5" opacity="0.35" />
        <rect x="156" y="156" width="88" height="66" rx="2" fill="none" stroke="var(--text-primary)" strokeWidth="1.5" opacity="0.35" />
        <rect x="228" y="150" width="10" height="22" rx="3" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2" />
        <rect x="174" y="100" width="52" height="30" rx="4" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2" />
        <path d="M184 111 H216 M184 119 H206" stroke="var(--art-accent)" strokeWidth="3" />
        {/* the letterbox */}
        <rect x="170" y="178" width="60" height="12" rx="3" fill="var(--art-glass)" stroke="var(--text-primary)" strokeWidth="2" />
        {/* the lamp above the door */}
        <path d="M200 30 V44" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path d="M184 44 H216 L208 56 H192 Z" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2.2" />
        {off ? (
          <circle cx="200" cy="58" r="4" fill="var(--art-shadow)" stroke="var(--text-primary)" strokeWidth="1.5" />
        ) : (
          <path d="M192 56 L166 110 H234 L208 56 Z" fill="var(--interactive)" opacity="0.16" stroke="none" />
        )}
        {/* the letter: dropping in, or on the ground beside the door */}
        {state === "confirm" && (
          <g className="stage-door-letter">
            <rect x="178" y="146" width="44" height="34" rx="3" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.2" />
            <path d="M178 150 L200 166 L222 150" fill="none" stroke="var(--text-primary)" strokeWidth="2" />
            <circle cx="212" cy="172" r="4" fill="var(--art-accent)" />
          </g>
        )}
        {off && (
          <g transform="rotate(-12 110 220)">
            <rect x="88" y="204" width="44" height="30" rx="3" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.2" />
            <path d="M88 208 L110 222 L132 208" fill="none" stroke="var(--text-primary)" strokeWidth="2" />
          </g>
        )}
        {/* a flight case beside the door */}
        <rect x="262" y="186" width="62" height="46" rx="4" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path d="M262 198 H324 M262 220 H324" stroke="var(--text-primary)" strokeWidth="1.5" opacity="0.4" />
        <rect x="286" y="203" width="14" height="10" rx="2" fill="var(--art-fill)" />
      </g>
    </SystemArt>
  );
}
