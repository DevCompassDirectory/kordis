import { useText } from "~/core/i18n/useText";
import { SystemArt } from "./SystemArt";

/** A spot on a stand with a burnt-out lamp and a curl of smoke (I3). */
export function BurntSpot() {
  const text = useText();
  return (
    <SystemArt label={text("system.error.art")}>
      <ellipse cx="200" cy="231" rx="110" ry="7" fill="var(--art-shadow)" />
      <line x1="20" y1="228" x2="380" y2="228" stroke="var(--border-subtle)" strokeWidth="2" strokeLinecap="round" />
      {/* the cable, from the back of the spot to the floor */}
      <path d="M150 116 C120 128 112 170 126 200 C136 222 104 228 60 226" fill="none" stroke="var(--art-fill)" strokeWidth="4" strokeLinecap="round" />
      {/* the stand: a tube with a collar and three legs */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M200 140 V200" stroke="var(--text-primary)" strokeWidth="10" />
        <path d="M200 140 V200" stroke="var(--art-fill)" strokeWidth="5" />
        <rect x="192" y="166" width="16" height="10" rx="3" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2" />
        <circle cx="212" cy="171" r="3.5" fill="var(--interactive)" stroke="var(--text-primary)" strokeWidth="1.5" />
        <path d="M200 200 L150 226 M200 200 L250 226" stroke="var(--text-primary)" strokeWidth="4" />
        <path d="M200 200 L200 224" stroke="var(--text-primary)" strokeWidth="3" opacity="0.6" />
        <circle cx="150" cy="226" r="3" fill="var(--text-primary)" />
        <circle cx="250" cy="226" r="3" fill="var(--text-primary)" />
      </g>
      {/* the yoke */}
      <path d="M158 96 V140 H242 V96" fill="none" stroke="var(--text-primary)" strokeWidth="9" strokeLinejoin="round" />
      <path d="M158 96 V140 H242 V96" fill="none" stroke="var(--art-fill)" strokeWidth="4" strokeLinejoin="round" />
      {/* the can, tilted, with fins and a dark, cracked lens */}
      <g transform="rotate(-12 200 100)" strokeLinejoin="round">
        <rect x="146" y="68" width="98" height="62" rx="16" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path d="M160 74 V124 M170 74 V124 M180 74 V124 M190 74 V124 M200 74 V124" stroke="var(--text-primary)" strokeWidth="2" opacity="0.35" />
        <path d="M156 78 Q196 70 236 78" fill="none" stroke="var(--surface-raised)" strokeWidth="2.5" opacity="0.35" />
        <rect x="240" y="60" width="16" height="78" rx="7" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <ellipse cx="258" cy="99" rx="7" ry="33" fill="var(--art-glass)" stroke="var(--text-primary)" strokeWidth="2" />
        <path d="M256 80 L260 92 L255 100 L259 112" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <circle cx="158" cy="98" r="6" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
      <circle cx="242" cy="98" r="6" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
      {/* a curl of smoke, no light */}
      <g className="system-art-drift system-art-smoke" fill="none" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round">
        <path d="M270 52 q-9 -10 1 -19 q10 -9 1 -19" />
        <path d="M286 58 q-7 -8 1 -15" />
        <circle cx="294" cy="34" r="4" />
        <circle cx="280" cy="20" r="2.5" />
      </g>
    </SystemArt>
  );
}
