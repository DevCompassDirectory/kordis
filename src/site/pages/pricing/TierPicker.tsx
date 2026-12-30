import { useId } from "react";
import { useText } from "~/core/i18n/useText";

export const PICKER_MAX = 200;

/**
 * The slider above the tiers (A08 3): how many people stand on a shift in a busy month. The number sits next
 * to the label, and one line under it says which tier fits; the card of that tier lights up.
 */
export function TierPicker({ people, onChange, tierName }: { people: number; onChange: (people: number) => void; tierName: string }) {
  const text = useText();
  const id = useId();
  return (
    <div data-tier-picker="" className="mx-auto mb-10 max-w-[560px]">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[15px] leading-6 font-semibold">
          {text("site.pricing.picker.label")}
        </label>
        <output htmlFor={id} className="text-[17px] font-semibold text-interactive tabular-nums">
          {people === PICKER_MAX ? `${PICKER_MAX}+` : people}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={1}
        max={PICKER_MAX}
        value={people}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-describedby={`${id}-help`}
        className="mt-3 h-6 w-full cursor-pointer accent-[var(--color-interactive)]"
      />
      <p id={`${id}-help`} className="m-0 mt-1 text-[14px] leading-5 text-text-secondary">
        {text("site.pricing.picker.help")}
      </p>
      <p data-fits="" aria-live="polite" className="m-0 mt-3 text-[15px] leading-6 font-medium">
        {text("site.pricing.picker.fits", { tier: tierName })}
      </p>
    </div>
  );
}
