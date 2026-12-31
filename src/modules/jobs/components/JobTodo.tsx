// Wat er nog nodig is (D2 3.8): after the yes, a list with a stand per line. Certificates go to the
// passport, the intake to F2, and a document of the project to signing (O.47c).
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { type Job, type JobTodoItem, todoOf } from "~/modules/jobs/jobs";
import { useJobDocuments } from "~/modules/jobs/useJobDocuments";
import { Button, Pill } from "~/core/ui";
import { jobBlock, jobBlockHead, jobBlockTitle, jobRow, jobRows } from "~/modules/jobs/components/block";

const actionKey = { certificate: "status.certificate.add", intake: "job.todo.fill", document: "job.documents.toSign" } as const;
const linkOf = (item: JobTodoItem) =>
  item.kind === "certificate"
    ? href("passport")
    : item.kind === "document" && item.requestId
      ? href("signingDocument", { id: item.requestId })
      : href("intake");

export function JobTodo({ job }: { job: Job }) {
  const text = useText();
  const documents = useJobDocuments(job.id);
  const items = todoOf(job, documents.data);
  const open = items.filter((i) => !i.done);
  // New times or a proposal back on shifts wait on him too (F4, TEKSTEN-APP-MPA 13); the answer is in Je shifts.
  const changed = job.shifts.filter((s) => s.state === "awaiting_times" && !s.started).length;
  const timesBack = job.shiftProposals.some((p) => p.side === "hiring_org") && job.state === "sent";
  const shiftTodo = [
    ...(changed > 0 ? [text("job.todo.change", { count: changed })] : []),
    ...(timesBack ? [text("job.todo.timesBack", { orgName: job.orgName })] : []),
  ];
  return (
    <section data-job-block="todo" className={jobBlock}>
      <div className={jobBlockHead}>
        <h2 className={jobBlockTitle}>{text("job.todo.title")}</h2>
        {/* The account counts as done: he reads this in his account (D.8, the proef). */}
        <Pill tone="brand">{text("job.todo.count", { done: items.length - open.length + 1, total: items.length + 1 })}</Pill>
      </div>
      {shiftTodo.map((line) => (
        <div key={line} data-todo="shifts" className="flex flex-wrap items-center justify-between gap-3 text-[15px] leading-6">
          <span>{line}</span>
          <Button href="#shifts">{text("job.todo.view")}</Button>
        </div>
      ))}
      {/* Only when the documents are known: else it could say that nothing is asked while one waits. */}
      {documents.data && open.length === 0 && shiftTodo.length === 0 ? (
        <p className="m-0 text-[15px] leading-6">{text("job.todo.none")}</p>
      ) : (
        <ul className={jobRows}>
          <li data-todo="account" data-done="true" className={jobRow}>
            <Step done n={1} />
            <span className="min-w-0 flex-1 text-[14px] leading-5 text-text-secondary">{text("job.todo.account")}</span>
            <span className="text-[13px] text-text-secondary">{text("job.todo.done")}</span>
          </li>
          {items.map((item, i) => {
            const key = item.kind === "certificate" ? `c-${item.name}` : item.kind === "document" ? `d-${item.id}` : "intake";
            const label = item.kind === "intake" ? text("job.todo.intake") : text(`job.todo.${item.kind}`, { name: item.name });
            return (
              <li key={key} data-todo={item.kind} data-done={item.done ? "true" : "false"} className={jobRow}>
                <Step done={item.done} n={i + 2} />
                <span className={item.done ? "min-w-0 flex-1 text-[14px] leading-5 text-text-secondary" : "min-w-0 flex-1 text-[14px] leading-5 font-medium"}>
                  {label}
                </span>
                {item.done ? (
                  <span className="text-[13px] text-text-secondary">{text("job.todo.done")}</span>
                ) : (
                  <Button href={linkOf(item)}>{text(actionKey[item.kind])}</Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** A step of the list: a check when it is done, else its number in a dashed circle (the proef, D.8). */
function Step({ done, n }: { done: boolean; n: number }) {
  return done ? (
    <span
      aria-hidden="true"
      className="grid size-[22px] flex-none place-items-center rounded-full bg-interactive-subtle text-[12px] font-bold text-interactive"
    >
      ✓
    </span>
  ) : (
    <span
      aria-hidden="true"
      className="grid size-[22px] flex-none place-items-center rounded-full border-[1.5px] border-dashed border-border-strong text-[12px] font-semibold text-text-muted"
    >
      {n}
    </span>
  );
}
