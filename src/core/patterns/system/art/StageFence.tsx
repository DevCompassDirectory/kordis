import { useText } from "~/core/i18n/useText";
import { SystemArt } from "./SystemArt";

/** Two crowd barriers, clipped together in front of a stage (I2). */
export function StageFence() {
  const text = useText();
  return (
    <SystemArt label={text("system.forbidden.art")}>
      <ellipse cx="200" cy="231" rx="160" ry="7" fill="var(--art-shadow)" />
      <line x1="20" y1="228" x2="380" y2="228" stroke="var(--border-subtle)" strokeWidth="2" strokeLinecap="round" />
      {/* the stage behind, a bit further away: a truss roof on two towers, two spots, speakers and the deck */}
      <g transform="translate(48 34) scale(0.76)" strokeLinejoin="round" strokeLinecap="round">
        <rect x="70" y="40" width="14" height="150" fill="none" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path
          d="M70 52 L84 64 L70 76 L84 88 L70 100 L84 112 L70 124 L84 136 L70 148 L84 160 L70 172 L84 184"
          fill="none"
          stroke="var(--art-fill)"
          strokeWidth="1.5"
        />
        <rect x="316" y="40" width="14" height="150" fill="none" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path
          d="M316 52 L330 64 L316 76 L330 88 L316 100 L330 112 L316 124 L330 136 L316 148 L330 160 L316 172 L330 184"
          fill="none"
          stroke="var(--art-fill)"
          strokeWidth="1.5"
        />
        <rect x="70" y="30" width="260" height="14" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path
          d="M84 30 L96 44 L108 30 L120 44 L132 30 L144 44 L156 30 L168 44 L180 30 L192 44 L204 30 L216 44 L228 30 L240 44 L252 30 L264 44 L276 30 L288 44 L300 30 L312 44"
          fill="none"
          stroke="var(--art-fill)"
          strokeWidth="1.5"
        />
        {/* the backdrop */}
        <rect x="90" y="56" width="220" height="112" rx="2" fill="var(--surface-tint)" stroke="var(--border-tint)" strokeWidth="2" />
        <path d="M118 56 V168 M146 56 V168 M174 56 V168 M202 56 V168 M230 56 V168 M258 56 V168 M286 56 V168" stroke="var(--border-tint)" strokeWidth="1.5" />
        {/* two spots hanging from the truss */}
        <path d="M140 44 V50 M260 44 V50" stroke="var(--text-primary)" strokeWidth="2.5" />
        <rect x="130" y="50" width="20" height="16" rx="4" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2" />
        <rect x="250" y="50" width="20" height="16" rx="4" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2" />
        <path d="M134 66 L120 120 H160 L146 66 Z M254 66 L240 120 H280 L266 66 Z" fill="var(--interactive)" opacity="0.12" stroke="none" />
        {/* the deck, with its skirt and a speaker on each side */}
        <rect x="62" y="166" width="276" height="16" rx="2" fill="var(--surface-raised)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <rect x="66" y="182" width="268" height="44" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2.5" />
        <path
          d="M100 184 V224 M134 184 V224 M168 184 V224 M202 184 V224 M236 184 V224 M270 184 V224 M304 184 V224"
          stroke="var(--text-primary)"
          strokeWidth="1.5"
          opacity="0.35"
        />
        <rect x="96" y="130" width="26" height="36" rx="3" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2" />
        <circle cx="109" cy="142" r="5" fill="var(--art-glass)" stroke="var(--text-primary)" strokeWidth="1.5" />
        <circle cx="109" cy="157" r="3" fill="var(--art-glass)" />
        <rect x="278" y="130" width="26" height="36" rx="3" fill="var(--art-fill)" stroke="var(--text-primary)" strokeWidth="2" />
        <circle cx="291" cy="142" r="5" fill="var(--art-glass)" stroke="var(--text-primary)" strokeWidth="1.5" />
        <circle cx="291" cy="157" r="3" fill="var(--art-glass)" />
      </g>
      <g transform="translate(36 41) scale(0.82)">
        {/* the left barrier: a tube frame, bars and two flat feet */}
        <g strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="136" cy="229" rx="84" ry="4" fill="var(--art-shadow)" />
          <rect x="56" y="132" width="156" height="66" rx="8" fill="none" stroke="var(--text-primary)" strokeWidth="8" />
          <rect x="56" y="132" width="156" height="66" rx="8" fill="none" stroke="var(--surface-raised)" strokeWidth="3" />
          <path
            d="M74 136 V194 M90 136 V194 M106 136 V194 M122 136 V194 M138 136 V194 M154 136 V194 M170 136 V194 M186 136 V194 M200 136 V194"
            stroke="var(--art-fill)"
            strokeWidth="3.5"
          />
          <path d="M66 198 L58 224 M66 198 L80 224 M202 198 L190 224 M202 198 L212 224" fill="none" stroke="var(--text-primary)" strokeWidth="3" />
          <path d="M50 225 H88 M182 225 H220" stroke="var(--text-primary)" strokeWidth="5" />
        </g>
        {/* the right barrier, a little in front */}
        <g strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="270" cy="230" rx="84" ry="4" fill="var(--art-shadow)" />
          <rect x="190" y="140" width="156" height="66" rx="8" fill="none" stroke="var(--text-primary)" strokeWidth="8" />
          <rect x="190" y="140" width="156" height="66" rx="8" fill="none" stroke="var(--surface-raised)" strokeWidth="3" />
          <path
            d="M208 144 V202 M224 144 V202 M240 144 V202 M256 144 V202 M272 144 V202 M288 144 V202 M304 144 V202 M320 144 V202 M334 144 V202"
            stroke="var(--art-fill)"
            strokeWidth="3.5"
          />
          <path d="M200 206 L192 226 M200 206 L214 226 M336 206 L324 226 M336 206 L346 226" fill="none" stroke="var(--text-primary)" strokeWidth="3" />
          <path d="M184 227 H222 M316 227 H354" stroke="var(--text-primary)" strokeWidth="5" />
        </g>
        {/* the hook that clips them together */}
        <rect x="196" y="150" width="20" height="12" rx="4" fill="var(--interactive)" stroke="var(--text-primary)" strokeWidth="2" />
      </g>
    </SystemArt>
  );
}
