import { type ReactNode, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { eH2, eLead } from "~/site/blocks/heading";
import { type Role, RoleScreen } from "./RoleScreens";
import { useSeq } from "~/site/blocks/play";
import { ScrollStory } from "~/site/blocks/ScrollStory";

const roles: Role[] = ["planner", "worker", "crew", "staff"];

const icons: Record<Role, ReactNode> = {
  planner: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  worker: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  crew: (
    <>
      <circle cx="8" cy="9" r="3" />
      <circle cx="16" cy="9" r="3" />
      <path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0" />
    </>
  ),
  staff: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </>
  ),
};

/** A screen under its role when the story stands still: it builds up once when it comes into view. */
function StillScreen({ role }: { role: Role }) {
  const ref = useRef<HTMLDivElement>(null);
  const seq = useSeq(ref);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cx(
        "mt-4 rounded-[18px] bg-surface-tint p-4 ring-1 ring-inset ring-border-tint transition-[opacity,translate] duration-700 ease-[cubic-bezier(.2,.7,.2,1)]",
        seq === "waiting" && "translate-y-3.5 opacity-0",
      )}
    >
      <RoleScreen role={role} />
    </div>
  );
}

/**
 * Iedereen ziet zijn eigen deel (#wie, f-roles): the four roles, and next to them what that role sees.
 * While you scroll the next role lights up and its screen comes in. Standing still each role has its screen under it.
 */
export function RolesStory() {
  const text = useText();
  return (
    <ScrollStory id="wie" labelledBy="roles-title" run="330vh" line>
      {({ live, p }) => {
        const current = live ? Math.min(roles.length - 1, Math.floor(p * roles.length * 0.999)) : -1;
        return (
          <>
            <div className="mb-[clamp(2rem,4vw,3.25rem)] max-w-[40rem] [@media(max-height:880px)]:mb-[18px]">
              <h2 id="roles-title" className={eH2}>
                {text("site.home.roles.title")}
              </h2>
              <div className={eLead}>{text("site.home.roles.lead")}</div>
            </div>
            <div className="grid items-center gap-[clamp(2rem,6vw,6rem)] min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <div className="flex min-w-0 flex-col">
                {roles.map((role, index) => (
                  <article
                    key={role}
                    data-role={role}
                    data-current={index === current ? "" : undefined}
                    className={cx(
                      "border-l-2 py-[18px] pl-[22px] max-[560px]:pl-4 [@media(min-width:900px)_and_(max-height:880px)]:py-[11px]",
                      live ? cx("transition-[opacity,border-color] duration-[400ms]", index === current ? "border-interactive opacity-100" : "border-border-subtle opacity-[.38]") : "border-border-subtle py-[22px]",
                    )}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="mb-2 size-[22px] fill-none stroke-interactive stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]">
                      {icons[role]}
                    </svg>
                    <h3 className="m-0 mb-1 text-[18px] font-semibold">{text(`site.home.roles.${role}.title`)}</h3>
                    <p className="m-0 max-w-[44ch] text-[15px] leading-[1.55] text-text-secondary">{text(`site.home.roles.${role}.body`)}</p>
                    {!live && <StillScreen role={role} />}
                  </article>
                ))}
              </div>
              {live && (
                <figure className="m-0 min-w-0">
                  <div aria-hidden="true" className="grid content-center rounded-[22px] bg-surface-tint p-[clamp(18px,3vw,36px)] ring-1 ring-inset ring-border-tint">
                    {roles.map((role, index) => (
                      <div
                        key={role}
                        data-role-screen={role}
                        className={cx(
                          "[grid-area:1/1] transition-[opacity,translate,scale] duration-500 ease-out",
                          index === current ? "opacity-100" : "pointer-events-none translate-y-[18px] scale-[.98] opacity-0",
                        )}
                      >
                        <RoleScreen role={role} />
                      </div>
                    ))}
                  </div>
                  <figcaption className="mt-3 text-[13px] leading-5 text-text-muted">{text("site.example.caption")}</figcaption>
                </figure>
              )}
            </div>
          </>
        );
      }}
    </ScrollStory>
  );
}
