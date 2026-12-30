import { Search, X } from "lucide-react";
import { useId } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";

/**
 * The search on Veelgestelde vragen (after GetYourGuide on Mobbin): one wide field in the opening that filters
 * the questions as you type. A line under it says how many were found, for a screen reader too.
 */
export function FaqSearch({ query, onChange, found }: { query: string; onChange: (query: string) => void; found: number }) {
  const text = useText();
  const id = useId();
  const searching = query.trim().length > 0;
  return (
    <div data-faq-search="" className="mx-auto w-full max-w-[600px]">
      <label htmlFor={id} className="sr-only">
        {text("site.faq.search.label")}
      </label>
      <div className="relative">
        <Search aria-hidden="true" size={20} strokeWidth={1.9} className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-text-muted" />
        <input
          id={id}
          type="search"
          value={query}
          onChange={(event) => onChange(event.target.value)}
          placeholder={text("site.faq.search.placeholder")}
          autoComplete="off"
          className={cx(
            "h-[58px] w-full rounded-full border-0 bg-surface pr-14 pl-[3.25rem] text-[17px] text-text-primary shadow-[0_1px_2px_rgba(23,21,43,0.05)] ring-1 ring-border-subtle ring-inset placeholder:text-text-muted [&::-webkit-search-cancel-button]:hidden",
            focusRing,
          )}
        />
        {searching && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={text("site.faq.search.clear")}
            className={cx(
              "absolute top-1/2 right-3 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-text-muted hover:bg-surface-sunken hover:text-text-primary",
              focusRing,
            )}
          >
            <X aria-hidden="true" size={18} strokeWidth={2} />
          </button>
        )}
      </div>
      {!searching && (
        <div data-faq-try="" className="mt-4 flex flex-wrap items-center gap-2 min-[861px]:justify-center">
          <span className="text-[14px] text-text-muted">{text("site.faq.search.try")}</span>
          {suggestions(text("site.faq.search.words")).map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => onChange(word)}
              className={cx(
                "min-h-8 cursor-pointer rounded-full border-0 bg-interactive-subtle px-3 text-[14px] leading-5 font-medium text-interactive transition-colors hover:bg-interactive hover:text-on-interactive",
                focusRing,
              )}
            >
              {word}
            </button>
          ))}
        </div>
      )}
      <p data-faq-found="" aria-live="polite" className="m-0 mt-3 min-h-6 text-[15px] leading-6 text-text-secondary min-[861px]:text-center">
        {!searching
          ? ""
          : found === 0
            ? text("site.faq.search.none", { query: query.trim() })
            : found === 1
              ? text("site.faq.search.found.one")
              : text("site.faq.search.found", { count: String(found) })}
      </p>
    </div>
  );
}

/** The words to try, from one text with commas. */
export function suggestions(words: string): string[] {
  return words
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean);
}
