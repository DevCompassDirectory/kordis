import { useText } from "~/core/i18n/useText";

/** The head of a project in a window (a-ptop): Projecten / the name, and its days and place in a pill. */
export function MiniProjectHead({ name, when }: { name: string; when: string }) {
  const text = useText();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="text-[17px]">
        <small className="text-[17px] text-text-muted">{text("site.example.nav.projects")} / </small>
        <b className="tracking-[-0.01em]">{name}</b>
      </div>
      <span className="rounded-full bg-surface-sunken px-2.5 py-1 text-[12.5px] whitespace-nowrap text-text-secondary">{when}</span>
    </div>
  );
}
