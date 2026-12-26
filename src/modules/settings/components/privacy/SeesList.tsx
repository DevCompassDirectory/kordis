// Wie wat van je ziet (H7 3.2): the clients he shares his passport with, each with the link to F9, where
// he changes it. Without one, the page says a client sees it only during a job.
import { Link } from "react-router";
import "~/core/i18n/privacy";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { List, ListRow } from "~/core/ui";
import type { SharingRow } from "~/modules/settings/privacy";
import { linkClass } from "~/modules/settings/components/privacy/linkClass";

/** In a card without padding (Card flush): the sentence and the rows run from edge to edge, as on the Startpunt. */
export function SeesList({ rows }: { rows: SharingRow[] }) {
  const text = useText();
  if (rows.length === 0)
    return (
      <p className="m-0 px-4 py-3.5 text-[14px] leading-[22px] text-text-secondary">
        {text("privacy.sees.empty")}
      </p>
    );
  return (
    <>
      <p className="m-0 border-b border-border-subtle px-4 py-3 text-[14px] leading-[22px]">
        {text("privacy.sees.body")}
      </p>
      <List bare columns={["minmax(0,1fr)", "auto"]}>
        {rows.map((row) => (
          <ListRow
            key={row.connectionId}
            primary={row.orgName}
            trailing={
              <Link
                to={href("client", { id: row.clientId })}
                className={linkClass}
              >
                {text("privacy.sees.link")}
              </Link>
            }
          />
        ))}
      </List>
    </>
  );
}
