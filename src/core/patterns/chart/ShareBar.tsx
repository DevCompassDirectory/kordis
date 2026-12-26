/** A thin bar behind a number: a share, in the colour of the buttons, never green or orange. */
export function ShareBar({ share }: { share: number }) {
  return (
    <span
      aria-hidden="true"
      data-share-bar=""
      className="mt-1 block h-1 w-full rounded-full bg-surface-sunken"
    >
      <span
        className="block h-1 rounded-full bg-interactive"
        style={{ width: `${Math.max(2, Math.min(100, share))}%` }}
      />
    </span>
  );
}
