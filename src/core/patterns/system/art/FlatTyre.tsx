import { useText } from "~/core/i18n/useText";
import { SystemArt } from "./SystemArt";

/** A telehandler that leans forward on a flat front tyre, with the air hissing out (I1). */
export function FlatTyre() {
  const text = useText();
  return (
    <SystemArt label={text("system.notFound.art")}>
      <ellipse cx="206" cy="231" rx="158" ry="7" fill="var(--art-shadow)" />
      <line x1="20" y1="228" x2="380" y2="228" stroke="var(--border-subtle)" strokeWidth="2" strokeLinecap="round" />
      <g transform="rotate(4 108 200)" strokeLinejoin="round" strokeLinecap="round">
        {/* the cylinder that lifts the boom */}
        <path d="M150 172 L196 124" stroke="var(--text-primary)" strokeWidth="10" />
        <path d="M150 172 L196 124" stroke="var(--art-fill)" strokeWidth="5" />
        <path d="M176 145 L196 124" stroke="var(--surface-raised)" strokeWidth="2.5" />
        {/* the boom: an outer and an inner part */}
        <path d="M92 152 L252 104" stroke="var(--text-primary)" strokeWidth="27" />
        <path d="M92 152 L252 104" stroke="var(--interactive)" strokeWidth="22" />
        <path d="M246 108 L302 91" stroke="var(--text-primary)" strokeWidth="20" />
        <path d="M246 108 L302 91" stroke="var(--art-accent)" strokeWidth="15" />
        <path d="M112 141 L236 104" stroke="var(--art-accent)" strokeWidth="3" opacity="0.7" />
        <circle cx="92" cy="152" r="9" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <circle cx="92" cy="152" r="3" fill="var(--text-primary)" />
        {/* the carriage and the forks, one behind the other */}
        <rect x="298" y="70" width="18" height="74" rx="3" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path d="M301 88 H313 M301 106 H313 M301 124 H313" stroke="var(--art-fill)" strokeWidth="2" />
        <path d="M316 132 H354" stroke="var(--art-fill)" strokeWidth="5" />
        <path d="M316 140 H362" stroke="var(--text-primary)" strokeWidth="6" />
        {/* the long, low chassis */}
        <path
          d="M58 166 Q58 150 74 150 H270 Q284 150 286 164 L288 184 Q288 196 276 196 H70 Q58 196 58 184 Z"
          fill="var(--surface-tint)"
          stroke="var(--text-primary)"
          strokeWidth="2.5"
        />
        <path d="M60 184 H286" stroke="var(--border-tint)" strokeWidth="7" />
        <path d="M60 184 H286" stroke="var(--text-primary)" strokeWidth="1.5" opacity="0.25" />
        <circle cx="278" cy="164" r="5" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2" />
        {/* the engine cover with its grille */}
        <path d="M64 150 V138 Q64 132 70 132 H118 Q124 132 124 138 V150" fill="var(--surface-tint)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path d="M74 140 H114 M74 145 H114" stroke="var(--art-fill)" strokeWidth="1.5" opacity="0.6" />
        {/* the cab, with a light on its roof */}
        <path d="M134 150 V102 Q134 96 140 96 H180 Q186 96 188 102 L196 150 Z" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path d="M128 98 H194" stroke="var(--text-primary)" strokeWidth="5" />
        <path d="M142 144 V106 H180 L186 144 Z" fill="var(--surface-tint)" stroke="var(--border-tint)" strokeWidth="1.5" />
        <path d="M150 136 L172 110" stroke="var(--surface-raised)" strokeWidth="3" opacity="0.8" />
        <path d="M152 94 Q152 84 160 84 Q168 84 168 94 Z" fill="var(--interactive)" stroke="var(--text-primary)" strokeWidth="2" />
        <path d="M196 150 V196" stroke="var(--text-primary)" strokeWidth="1.5" opacity="0.25" />
        <rect x="140" y="196" width="26" height="6" rx="2" fill="var(--art-fill)" />
        {/* the rear wheel, round, with tread and bolts */}
        <circle cx="108" cy="200" r="28" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <circle cx="108" cy="200" r="23" fill="none" stroke="var(--text-primary)" strokeWidth="3" strokeDasharray="3 6" opacity="0.45" />
        <circle cx="108" cy="200" r="13" fill="var(--surface-ground)" stroke="var(--text-primary)" strokeWidth="2" />
        <circle cx="108" cy="200" r="4" fill="var(--text-primary)" />
        <circle cx="108" cy="192" r="1.6" fill="var(--text-primary)" />
        <circle cx="116" cy="200" r="1.6" fill="var(--text-primary)" />
        <circle cx="108" cy="208" r="1.6" fill="var(--text-primary)" />
        <circle cx="100" cy="200" r="1.6" fill="var(--text-primary)" />
      </g>
      {/* the front wheel, flat: wide at the bottom, low on the ground */}
      <path
        d="M222 212 Q222 184 252 184 Q282 184 282 212 Q288 222 294 228 H210 Q216 222 222 212 Z"
        fill="var(--art-fill)"
        stroke="var(--text-primary)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M228 206 Q232 190 252 190 Q272 190 276 206" fill="none" stroke="var(--text-primary)" strokeWidth="3" strokeDasharray="3 6" opacity="0.45" />
      <path d="M214 226 Q222 220 230 226 M274 226 Q282 220 290 226" fill="none" stroke="var(--text-primary)" strokeWidth="1.5" opacity="0.4" />
      <ellipse cx="252" cy="211" rx="13" ry="11" fill="var(--surface-ground)" stroke="var(--text-primary)" strokeWidth="2" />
      <ellipse cx="252" cy="211" rx="4" ry="3.5" fill="var(--text-primary)" />
      {/* the air going out */}
      <g className="system-art-drift" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round">
        <path d="M300 220 q7 -5 14 0" />
        <path d="M304 208 q7 -5 14 0" />
        <path d="M302 196 q7 -5 14 0" />
        <circle cx="324" cy="214" r="2.5" />
      </g>
    </SystemArt>
  );
}
