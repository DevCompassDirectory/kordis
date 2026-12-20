import { useState } from "react";
import type { ReactNode } from "react";
import { AppFrame } from "./AppFrame";
import { Rail } from "./Rail";
import type { RailItemProps } from "./RailItem";

export interface AdminFrameProps {
  /** Where the word Kordis leads. */
  home: string;
  /** The name of the menu for a screen reader. */
  navLabel: string;
  /** The parts of the admin that are built. */
  items: RailItemProps[];
  /** Below the menu: back to the app. */
  footer: RailItemProps[];
  children: ReactNode;
}

/**
 * The shell of our own admin (group T, COMPONENTS 5.1a, ARCHITECTUUR 3.46): the frame of the app with
 * its own menu, and no choice of a company, because the admin belongs to Kordis and not to a company.
 */
export function AdminFrame({ home, navLabel, items, footer, children }: AdminFrameProps) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div data-frame="admin">
      <AppFrame
        rail={
          <Rail
            home={home}
            navLabel={navLabel}
            switcher={null}
            groups={[{ key: "admin", items }]}
            footer={footer}
            collapsed={collapsed}
            onToggle={() => setCollapsed((c) => !c)}
          />
        }
      >
        {children}
      </AppFrame>
    </div>
  );
}
