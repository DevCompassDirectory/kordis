// A small neutral label in the admin: Concept, Verouderd, Jij. Never green or orange (CLAUDE.md).
export function Badge({ children }: { children: string }) {
  return <span className="rounded-sm border border-border-subtle px-1.5 py-0.5 text-[12px] text-text-secondary">{children}</span>;
}
