// The passport of a person in the network (E12 4): only when he shares it, and then his certificates,
// his insurances and whether his intake holds, each part under its own small heading. Never a document
// itself: those open with a job.
import type { ReactNode } from "react";
import { DeadlineRow } from "~/core/patterns";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import type { Person } from "~/modules/network/network";

/** A part of the passport: a heading of 13 medium, smaller than the title of the card (redesign rule 5). */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 px-4 py-4">
      <h3 className="m-0 text-[13px] leading-5 font-medium text-text-secondary">
        {title}
      </h3>
      {children}
    </section>
  );
}

const quiet = "m-0 text-[14px] leading-[22px] text-text-secondary";

export function PassportBlock({
  person,
  name,
}: {
  person: Person;
  name: string;
}) {
  const text = useText();
  if (!person.sharesPassport) {
    return (
      <Card title={text("person.passport.title")}>
        <p data-passport="hidden" className={quiet}>
          {text("person.passport.notShared", { name })}
        </p>
      </Card>
    );
  }
  return (
    <Card title={text("person.passport.title")} flush>
      <div
        data-passport="shared"
        className="flex flex-col divide-y divide-border-subtle"
      >
        <Part title={text("person.passport.certificates")}>
          {person.certificates.length === 0 ? (
            <p className={quiet}>{text("person.passport.certificates.none")}</p>
          ) : (
            person.certificates.map((c) => (
              <DeadlineRow
                key={`${c.typeKey}-${c.customName ?? ""}`}
                title={c.name}
                kind="certificate"
                held
                date={c.validUntil}
              />
            ))
          )}
        </Part>
        <Part title={text("person.passport.insurances")}>
          {person.insurances.length === 0 ? (
            <p className={quiet}>{text("person.passport.insurances.none")}</p>
          ) : (
            person.insurances.map((i) => (
              <DeadlineRow
                key={i.kind}
                title={i.kind}
                kind="insurance"
                held
                date={i.validUntil}
              />
            ))
          )}
        </Part>
        <Part title={text("person.passport.intake")}>
          <p className="m-0 text-[14px] leading-[22px]">
            {text(
              person.intakeValid
                ? "person.passport.intake.valid"
                : "person.passport.intake.missing",
            )}
          </p>
        </Part>
      </div>
    </Card>
  );
}
