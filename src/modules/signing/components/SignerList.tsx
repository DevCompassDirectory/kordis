import "~/core/i18n/signing";
import type { ReactNode } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Avatar, Card, List, ListRow } from "~/core/ui";
import type { Signer } from "~/modules/signing/signing";

export interface SignerListProps {
  signers: Signer[];
  /** A handling on the line of one signer, such as Herinner for whoever has not signed yet. */
  actionFor?: (signer: Signer) => ReactNode;
}

/**
 * Wie er tekent (D3 3): who signed, with the day, and who did not yet. A card of its own above the text,
 * because who signed and when is the first thing a signed document says.
 */
export function SignerList({ signers, actionFor }: SignerListProps) {
  const text = useText();
  if (signers.length === 0) return null;
  const action = actionFor ? signers.map((s) => actionFor(s)) : [];
  // The name with its state under it, so the list fits a narrow column (D.8), and a column for the handling
  // only when a line has one.
  const columns = action.some(Boolean)
    ? ["minmax(0,1fr)", "auto"]
    : ["minmax(0,1fr)"];
  return (
    <div data-signers="">
      <Card title={text("sign.others.title")} flush>
        <List bare columns={columns}>
          {signers.map((s, i) => (
            <ListRow
              key={s.requestId}
              lead={<Avatar name={s.name} size="md" />}
              primary={
                <span className="flex min-w-0 flex-col">
                  <span className="[overflow-wrap:anywhere]">{s.name}</span>
                  <span className="text-[13px] leading-5 font-normal text-text-secondary">
                    {s.signedAt
                      ? text("signing.row.signed", {
                          date: formatMomentDate(s.signedAt),
                        })
                      : s.declinedAt
                        ? text("signing.row.declined")
                        : text("sign.others.notYet")}
                  </span>
                </span>
              }
              trailing={action[i] || undefined}
            />
          ))}
        </List>
      </Card>
    </div>
  );
}
