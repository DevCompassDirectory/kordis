// Ik kan toch niet (F4 4, ARCHITECTUUR 3.69): once he accepted, he can withdraw from the job with a message to
// the company. cancel-booking cancels the job from his side; open requests to sign lapse.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, Textarea, useToast } from "~/core/ui";
import { type Job, withdrawJob } from "~/modules/jobs/jobs";

export function JobWithdraw({ job, onDone }: { job: Job; onDone: () => void }) {
  const text = useText();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!message.trim()) {
      setError(true);
      return;
    }
    setBusy(true);
    const result = await withdrawJob(job.id, message);
    setBusy(false);
    if (!result.ok) {
      toast.problem(text("common.state.failed.title"));
      return;
    }
    setOpen(false);
    onDone();
  }

  return (
    <div data-job-withdraw>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {text("job.withdraw")}
      </Button>
      {open && (
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title={text("job.withdraw.title")}
          footer={
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                {text("common.cancel")}
              </Button>
              <Button
                variant="danger"
                loading={busy}
                onClick={() => void submit()}
              >
                {text("job.withdraw.submit")}
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <p className="m-0 text-[15px] leading-6">
              {text("job.withdraw.body", { orgName: job.orgName })}
            </p>
            <Field
              label={text("job.withdraw.message", { orgName: job.orgName })}
              error={
                error
                  ? text("job.withdraw.message.error", { orgName: job.orgName })
                  : undefined
              }
            >
              <Textarea
                name="job-withdraw-message"
                value={message}
                onChange={(value) => {
                  setMessage(value);
                  if (value.trim()) setError(false);
                }}
                rows={3}
              />
            </Field>
          </div>
        </Modal>
      )}
    </div>
  );
}
