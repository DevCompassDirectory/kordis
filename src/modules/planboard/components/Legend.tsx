// What the marks of the board mean (J5 3, 8): a mark with a word, never a colour. Crew of a supplier never has a
// clash: who comes is up to the supplier.
import { useText } from "~/core/i18n/useText";
import { OpenMark } from "~/modules/planboard/components/words";

export function Legend() {
  const text = useText();
  return (
    <div
      data-legend=""
      className="flex flex-col gap-1 text-[12px] leading-[18px] text-text-muted"
    >
      <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="inline-flex items-center gap-1.5">
          <OpenMark />
          {text("planBoard.legend.open")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-3.5 flex-none text-text-secondary"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              d="M5.5 2.5 2.5 5.5M2.5 2.5l3 3M8 3.5h5.5M8 8h5.5M2.5 12.5h11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {text("planBoard.legend.clash")}
        </span>
      </p>
      <p className="m-0">{text("planBoard.legend.crew")}</p>
    </div>
  );
}
