// The passport of a person in the network (E12 4): only when he shares it, and then his certificates,
// his insurances and whether his intake holds. Never a document itself: those open with a job.
import { DeadlineRow } from "~/core/patterns";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import type { Person } from "~/modules/network/network";

export function PassportBlock({ person, name }: { person: Person; name: string }) {
  const text = useText();
  if (!person.sharesPassport) {
    return (
      <Card title={text("person.passport.title")}>
        <p data-passport="hidden" className="m-0 text-[15px] text-text-muted">
          {text("person.passport.notShared", { name })}
        </p>
      </Card>
    );
  }
  return (
    <Card title={text("person.passport.title")}>
      <div data-passport="shared" className="flex flex-col gap-5">
        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-[15px] font-semibold">{text("person.passport.certificates")}</h3>
          {person.certificates.length === 0 ? (
            <p className="m-0 text-[15px] text-text-muted">{text("person.passport.certificates.none")}</p>
          ) : (
            person.certificates.map((c) => (
              <DeadlineRow key={`${c.typeKey}-${c.customName ?? ""}`} title={c.name} kind="certificate" held date={c.validUntil} />
            ))
          )}
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-[15px] font-semibold">{text("person.passport.insurances")}</h3>
          {person.insurances.length === 0 ? (
            <p className="m-0 text-[15px] text-text-muted">{text("person.passport.insurances.none")}</p>
          ) : (
            person.insurances.map((i) => (
              <DeadlineRow key={i.kind} title={i.kind} kind="insurance" held date={i.validUntil} />
            ))
          )}
        </section>
        <p className="m-0 text-[15px]">{text(person.intakeValid ? "person.passport.intake.valid" : "person.passport.intake.missing")}</p>
      </div>
    </Card>
  );
}
