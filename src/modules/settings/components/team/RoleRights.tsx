// Wat een rol mag (H3 3 point 4): the table of E00 1, folded shut. A table folds as an Accordion, a card that
// lines up with the cards above it (ARCHITECTUUR 3.102), not as a Disclosure, which is for a sentence.
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Accordion, AccordionItem } from "~/core/ui";
import { rights, roleKey } from "~/modules/settings/components/team/roles";

const roles = ["owner", "planner", "project_lead", "employee"] as const;

export function RoleRights() {
  const text = useText();
  return (
    <Accordion separate>
      <AccordionItem title={text("settings.team.rights")}>
        <div className="overflow-x-auto pt-2">
          {/* Wide enough that a cell never stands as a narrow column of words: on a phone the table scrolls
              sideways in its own box. Every cell starts on the first line of its row. */}
          <table className="w-full min-w-[680px] border-collapse text-[14px] leading-[22px] [&_td]:align-top [&_th]:align-top">
            <thead>
              <tr className="border-b border-border-subtle text-left text-text-secondary">
                <th scope="col" className="py-2 pr-3 font-medium">
                  {text("settings.team.rights.action")}
                </th>
                {roles.map((role) => (
                  <th key={role} scope="col" className="px-2 py-2 font-medium">
                    {text(roleKey[role])}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rights.map(({ row, cells }) => (
                <tr
                  key={row}
                  className="border-b border-border-subtle last:border-b-0"
                >
                  <th scope="row" className="py-2 pr-3 text-left font-normal">
                    {text(
                      `settings.team.rights.row.${row}` as Parameters<
                        typeof text
                      >[0],
                    )}
                  </th>
                  {cells.map((cell, i) => (
                    <td
                      key={roles[i]}
                      className={
                        cell === "no"
                          ? "px-2 py-2 text-text-secondary"
                          : "px-2 py-2"
                      }
                    >
                      {text(
                        `settings.team.rights.${cell}` as Parameters<
                          typeof text
                        >[0],
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 mt-3 text-[13px] leading-5 text-text-secondary">
          {text("settings.team.rights.crew")}
        </p>
      </AccordionItem>
    </Accordion>
  );
}
