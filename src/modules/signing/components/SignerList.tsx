import "~/core/i18n/signing";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { Signer } from "~/modules/signing/signing";

/** Wie er tekent (D3 3): who signed, with the day, and who did not yet. */
export function SignerList({ signers }: { signers: Signer[] }) {
  const text = useText();
  if (signers.length === 0) return null;
  return (
    <section data-signers className="flex flex-col gap-2">
      <h2 className="m-0 text-[17px] leading-6 font-semibold">{text("sign.others.title")}</h2>
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[15px] leading-6">
        {signers.map((s) => (
          <li key={s.requestId} data-signed={s.signedAt ? "yes" : "no"} className={s.signedAt ? "" : "text-text-secondary"}>
            {s.signedAt ? text("sign.others.signed", { name: s.name, date: formatMomentDate(s.signedAt) }) : text("sign.others.waiting", { name: s.name })}
          </li>
        ))}
      </ul>
    </section>
  );
}
