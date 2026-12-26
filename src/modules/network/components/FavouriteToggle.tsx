// Favoriet (E10 10, E12 10): a mark for the whole company, for owner and planner. The person never sees it, and a
// favourite never sorts to the top. In the list a small button with a star per row; on E12 a button with the words
// of what it does in the head, with what a favourite means in its tooltip. Both write connection_notes straight
// (DATABASE 15.7) and say it with network.favorite.added or network.favorite.removed.
import { useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useState } from "react";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { Button, cx, focusRing, Tooltip, useToast } from "~/core/ui";
import { setFavourite } from "~/modules/network/network";

export interface FavouriteToggleProps {
  orgId: string;
  connectionId: string;
  name: string;
  favourite: boolean;
  /** compact: the star alone, for a row of the list. */
  compact?: boolean;
  /** After the write; the list and the page read again by themselves. */
  onChanged?: () => void;
}

export function FavouriteToggle({
  orgId,
  connectionId,
  name,
  favourite,
  compact = false,
  onChanged,
}: FavouriteToggleProps) {
  const text = useText();
  const toast = useToast();
  const queries = useQueryClient();
  const [busy, setBusy] = useState(false);
  const label = text(
    favourite ? "network.favorite.remove" : "network.favorite.add",
  );

  async function toggle() {
    setBusy(true);
    try {
      await setFavourite(orgId, connectionId, !favourite);
      toast.confirm(
        text(
          favourite ? "network.favorite.removed" : "network.favorite.added",
          { name },
        ),
      );
      void queries.invalidateQueries({ queryKey: ["networkNotes", orgId] });
      void queries.invalidateQueries({
        queryKey: ["connectionNote", connectionId],
      });
      onChanged?.();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  const star = (
    <Star
      aria-hidden="true"
      className={cx(
        "size-4",
        favourite ? "fill-current text-text-primary" : "text-text-muted",
      )}
    />
  );
  const iconButton = (
    <button
      type="button"
      data-favourite={favourite}
      aria-pressed={favourite}
      aria-label={label}
      title={label}
      disabled={busy}
      onClick={() => void toggle()}
      className={cx(
        "inline-flex size-8 items-center max-lg:-ml-2 justify-center rounded-md hover:bg-surface-sunken disabled:opacity-60",
        focusRing,
      )}
    >
      {star}
    </button>
  );
  if (compact) return iconButton;
  // On a phone the star alone, so the button never squeezes the name next to it (rule 11).
  return (
    <span data-favourite={favourite} className="inline-flex">
      <span className="sm:hidden">{iconButton}</span>
      <span className="max-sm:hidden">
        <Tooltip content={text("network.favorite.note")} side="bottom">
          <Button
            size="md"
            icon={star}
            loading={busy}
            onClick={() => void toggle()}
          >
            {label}
          </Button>
        </Tooltip>
      </span>
    </span>
  );
}
