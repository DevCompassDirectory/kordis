// Wie leest mee in the chat of a project, by name (J4 3, O.55): the own company, the zzp'ers, the employees, and per
// supplier the one who brings his people, with his crew behind Toon. Only owner, planner and project lead get it.
import "~/core/i18n/messages";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Avatar, cx, focusRing } from "~/core/ui";

export type ReaderGroup = "org" | "employees" | "workers" | "suppliers";

export interface ReaderName {
  profileId?: string;
  name: string;
  group: ReaderGroup;
  /** The own company for group org; the company of a supplier. */
  orgName?: string | null;
  orgId?: string | null;
  /** owner, planner or project_lead for group org; else the role on the project. */
  role?: string | null;
  /** The company, or who manages a supplier; false for his crew. */
  lead?: boolean;
}

const companyRoles = ["owner", "planner", "project_lead", "employee"] as const;
type CompanyRole = (typeof companyRoles)[number];
const isCompanyRole = (role: string): role is CompanyRole => (companyRoles as readonly string[]).includes(role);

interface Part {
  key: string;
  title: string;
  people: ReaderName[];
  /** Of a supplier: his crew, behind Toon. */
  crew: ReaderName[];
}

/** The parts of the list, in the order of the proef: the company, zzp'ers, employees, then each supplier. */
export function readerParts(names: ReaderName[], text: ReturnType<typeof useText>): Part[] {
  const parts: Part[] = [];
  const org = names.filter((n) => n.group === "org");
  if (org.length > 0)
    parts.push({ key: "org", title: org.find((n) => n.orgName)?.orgName ?? text("chat.readers.group.org"), people: org, crew: [] });
  for (const group of ["workers", "employees"] as const) {
    const inGroup = names.filter((n) => n.group === group);
    if (inGroup.length > 0) parts.push({ key: group, title: text(`chat.readers.group.${group}`), people: inGroup, crew: [] });
  }
  const suppliers = new Map<string, ReaderName[]>();
  for (const n of names.filter((r) => r.group === "suppliers")) {
    const key = n.orgId ?? n.orgName ?? "";
    suppliers.set(key, [...(suppliers.get(key) ?? []), n]);
  }
  for (const [key, people] of suppliers) {
    const leads = people.filter((p) => p.lead !== false);
    const crew = people.filter((p) => p.lead === false);
    const first = leads[0];
    parts.push({
      key: `supplier-${key}`,
      title: first ? text("chat.readers.via", { name: first.name }) : (people[0]?.orgName ?? text("chat.readers.group.suppliers")),
      // Without someone who manages it, the crew stands there itself.
      people: leads.length > 0 ? leads : crew,
      crew: leads.length > 0 ? crew : [],
    });
  }
  return parts;
}

export function ReaderList({ names, meId }: { names: ReaderName[]; /** The reader himself: Eigenaar · jij. */ meId?: string | null }) {
  const text = useText();
  const [shown, setShown] = useState<Set<string>>(() => new Set());
  const roleOf = (n: ReaderName): string | null => {
    const role = n.role ? (n.group === "org" && isCompanyRole(n.role) ? text(`common.role.${n.role}`) : n.role) : null;
    if (meId && n.profileId === meId && role) return text("chat.readers.you", { role });
    return role;
  };
  const row = (n: ReaderName, index: number, line: string | null, toggle?: { open: boolean; onClick: () => void }) => (
    <li key={`${n.profileId ?? n.name}-${index}`} className="flex items-center gap-3 py-1.5">
      <Avatar name={n.name} size="md" />
      <div className="flex min-w-0 grow flex-col">
        <span className="text-[14px] leading-5 font-[550] [overflow-wrap:anywhere]">{n.name}</span>
        {line && <span className="text-[12.5px] leading-[18px] text-text-secondary">{line}</span>}
      </div>
      {toggle && (
        <button
          type="button"
          data-reader-toggle=""
          aria-expanded={toggle.open}
          onClick={toggle.onClick}
          className={cx(
            "flex-none cursor-pointer rounded-sm text-[13px] leading-5 font-medium text-interactive hover:text-interactive-hover",
            focusRing,
          )}
        >
          {text(toggle.open ? "chat.readers.hide" : "chat.readers.show")}
        </button>
      )}
    </li>
  );
  return (
    <div data-reader-names="" className="flex flex-col gap-3">
      {readerParts(names, text).map((part) => {
        const open = shown.has(part.key);
        const last = part.people.length - 1;
        return (
          <section key={part.key} data-reader-group={part.key.startsWith("supplier") ? "suppliers" : part.key} className="flex flex-col">
            <h3 className="m-0 text-[12px] leading-[18px] font-semibold text-text-muted">{part.title}</h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {part.people.map((n, index) =>
                index === last && part.crew.length > 0
                  ? row(n, index, text("chat.readers.more", { count: part.crew.length }), {
                      open,
                      onClick: () =>
                        setShown((current) => {
                          const next = new Set(current);
                          if (next.has(part.key)) next.delete(part.key);
                          else next.add(part.key);
                          return next;
                        }),
                    })
                  : row(n, index, roleOf(n)),
              )}
              {open && part.crew.map((n, index) => row(n, part.people.length + index, roleOf(n)))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
