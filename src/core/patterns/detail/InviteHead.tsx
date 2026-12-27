import type { ReactNode } from "react";

export interface InviteHeadProps {
  /** Who it is from: the company, and the project after a dot or in the sentence of the invitation. */
  from: string;
  /** Up to two letters on the tile before `from`, from `from` when empty. */
  mono?: string;
  /** The title in large type: the role, Het dossier, the kind of document. The h1 of a link page. */
  title: string;
  /** One short line under the title. */
  sub?: string;
  /** The chips at the bottom: the stand, the days, the place. Short words, at most three. */
  facts?: ReactNode[];
  as?: "h1" | "h2";
}

function letters(name: string): string {
  const words = name.split(/[\s,·]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
}

/**
 * The head of an invitation (KORDIS-DESIGN 2, het verloop): the gradient with white, short text, once per screen.
 * On the pages of the zzp'er for his job, his dossier and signing (D.8, ARCHITECTUUR 3.140). Never behind a form.
 */
export function InviteHead({ from, mono, title, sub, facts = [], as: Heading = "h2" }: InviteHeadProps) {
  return (
    <div
      data-invite-head=""
      className="flex min-w-0 flex-col rounded-xl bg-[image:var(--gradient-brand)] px-4 py-4 text-on-gradient sm:px-5 sm:py-[18px]"
    >
      <p className="m-0 flex min-w-0 items-center gap-2 text-[13px] leading-5 opacity-95">
        <span aria-hidden="true" className="grid size-6 flex-none place-items-center rounded-sm bg-[rgba(255,255,255,0.22)] text-[10px] font-bold">
          {mono ?? letters(from)}
        </span>
        <span className="min-w-0">{from}</span>
      </p>
      <Heading className="m-0 mt-2.5 text-[20px] leading-7 font-semibold tracking-[-0.01em] [overflow-wrap:anywhere] sm:text-[26px] sm:leading-8">
        {title}
      </Heading>
      {sub && <p className="m-0 mt-0.5 text-[14px] leading-5 opacity-90">{sub}</p>}
      {facts.length > 0 && (
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
          {facts.map((fact, i) => (
            <li key={i} className="inline-flex items-center rounded-full bg-[rgba(255,255,255,0.2)] px-2.5 py-[3px] text-[12px] leading-4 whitespace-nowrap">
              {fact}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
