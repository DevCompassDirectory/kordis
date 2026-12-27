// Afmelden (F4, TEKSTEN-APP-MPA 13): for one or more shifts that have not begun, without a reason. The job and
// the terms stay; the company decides whether it goes on. The whole job is Ik kan toch niet, below. He may propose
// who takes his place (ARCHITECTUUR 3.139), not on a job of a crew supplier: the supplier chooses.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { SignOffDialog } from "~/core/patterns";
import { Button, useToast } from "~/core/ui";
import { type Job, proposalRefusal, signableShifts, signOffShifts } from "~/modules/jobs/jobs";
import { lineOf } from "~/modules/jobs/components/JobShifts";
import { jobBlock } from "~/modules/jobs/components/block";

export function JobSignOff({ job, onDone, inCard = false }: { job: Job; onDone: () => void; inCard?: boolean }) {
  const text = useText();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const shifts = signableShifts(job);
  if (shifts.length === 0) return null;

  return (
    <section data-job-block="sign-off" className={inCard ? "flex flex-col gap-3" : jobBlock}>
      <div>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          {text(shifts.length === 1 ? "shift.signOff" : "shift.signOff.many")}
        </Button>
      </div>
      <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.signOff.whole")}</p>
      <SignOffDialog
        open={open}
        onClose={() => setOpen(false)}
        shifts={shifts.map((s) => ({ id: s.id, line: lineOf(s) }))}
        canPropose={!job.crewJob}
        onConfirm={async (ids, proposal) => {
          const result = await signOffShifts(ids, proposal);
          if (!result.ok) return proposalRefusal(result) ?? false;
          toast.confirm(
            ids.length === shifts.length
              ? text("job.signedOff.all", { orgName: job.orgName })
              : text("shift.signOff.doneCount", { count: ids.length }),
          );
          onDone();
          return true;
        }}
      />
    </section>
  );
}
