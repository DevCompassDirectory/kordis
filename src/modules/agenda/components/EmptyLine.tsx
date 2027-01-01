// "Niets in deze periode." in the middle of the calendar itself, where the bars would be (G1 5), in the month and
// the week. It lies over the days, so a click still reaches them.
export function EmptyLine({ text }: { text: string }) {
  return (
    <p
      data-agenda-empty=""
      className="pointer-events-none absolute inset-0 m-0 flex items-center justify-center p-4 text-center text-[13px] leading-5 text-text-secondary"
    >
      <span className="rounded-md bg-surface-raised px-2.5 py-0.5">{text}</span>
    </p>
  );
}
