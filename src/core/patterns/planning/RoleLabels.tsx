// The roles of a person as labels (COMPONENTS 4.20): a name per role, never a plural, on name. Nothing when there
// are none: the page says that in its own words.
export interface RoleLabelsProps {
  roles: string[];
}

export function RoleLabels({ roles }: RoleLabelsProps) {
  if (roles.length === 0) return null;
  const sorted = [...roles].sort((a, b) => a.localeCompare(b, "nl"));
  return (
    <ul
      data-role-labels=""
      className="m-0 flex list-none flex-wrap gap-1.5 p-0"
    >
      {sorted.map((name) => (
        <li
          key={name}
          className="rounded-full border border-border-subtle bg-surface-sunken px-2 py-0.5 text-[12px] leading-4 font-medium text-text-secondary"
        >
          {name}
        </li>
      ))}
    </ul>
  );
}
