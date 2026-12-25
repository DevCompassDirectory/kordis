// Wat er nog nodig is (D2 3.8): after the yes, a list with a stand per line. Certificates go to the
// passport, the intake to F2. Signing and the papers for abroad come with their steps.
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { type Job, todoOf } from "~/modules/jobs/jobs";

export function JobTodo({ job }: { job: Job }) {
  const text = useText();
  const items = todoOf(job);
  const open = items.filter((i) => !i.done);
  // New times or a proposal back on shifts wait on him too (F4, TEKSTEN-APP-MPA 13); the answer is in Je shifts.
  const changed = job.shifts.filter((s) => s.state === "awaiting_times" && !s.started).length;
  const timesBack = job.shiftProposals.some((p) => p.side === "hiring_org") && job.state === "sent";
  const shiftTodo = [
    ...(changed > 0 ? [text("job.todo.change", { count: changed })] : []),
    ...(timesBack ? [text("job.todo.timesBack", { orgName: job.orgName })] : []),
  ];
  return (
    <section data-job-block="todo" className="flex flex-col gap-3">
      <h2 className="m-0 text-[17px] leading-6 font-medium">{text("job.todo.title")}</h2>
      {shiftTodo.map((line) => (
        <div key={line} data-todo="shifts" className="flex flex-wrap items-center justify-between gap-3 text-[15px] leading-6">
          <span>{line}</span>
          <Button href="#shifts">{text("job.todo.view")}</Button>
        </div>
      ))}
      {open.length === 0 && shiftTodo.length === 0 ? (
        <p className="m-0 text-[15px] leading-6">{text("job.todo.none")}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {items.map((item) => {
            const label = item.kind === "certificate" ? text("job.todo.certificate", { name: item.name }) : text("job.todo.intake");
            return (
              <li key={item.kind === "certificate" ? `c-${item.name}` : "intake"} data-todo={item.kind} data-done={item.done ? "true" : "false"} className="flex flex-wrap items-center justify-between gap-3 text-[15px] leading-6">
                <span className={item.done ? "text-text-secondary" : undefined}>{label}</span>
                {item.done ? (
                  <span className="text-[14px] text-text-secondary">{text("job.todo.done")}</span>
                ) : (
                  <Button href={item.kind === "certificate" ? href("passport") : href("intake")}>
                    {item.kind === "certificate" ? text("status.certificate.add") : text("job.todo.fill")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
