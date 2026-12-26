// Zelf mensen inhuren (H4 3 for a sole trader, 4 and 5): what it is and what it costs, Aanzetten with
// the processing agreement, and once on how many free dossiers are left and Uitzetten. Uitzetten waits while a job
// runs, and while Crew leveren is on (H4 10). A row of a card: the title and the state left, the button right.
import { useState } from "react";
import { disableHiring, enableHiring, type Plan } from "~/core/auth/hiring";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { SettingsBlock } from "~/core/patterns";
import {
  Button,
  Checkbox,
  cx,
  focusRing,
  InlineNotice,
  Modal,
  useToast,
} from "~/core/ui";

interface Props {
  orgId: string;
  plan: Plan;
  onChanged: () => void;
  /** The confirmation can also be opened from Crew leveren (H4 10); then the page holds whether it is open. */
  asking?: boolean;
  onAsking?: (open: boolean) => void;
}

export function HireBlock({ orgId, plan, onChanged, asking, onAsking }: Props) {
  const text = useText();
  const toast = useToast();
  const [ownOpen, setOwnOpen] = useState(false);
  const open = asking ?? ownOpen;
  const setOpen = onAsking ?? setOwnOpen;
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState<"running" | "crew_on" | null>(null);

  function close() {
    setOpen(false);
    setAccepted(false);
    setFailed(false);
  }

  async function enable() {
    setBusy(true);
    setFailed(false);
    const result = await enableHiring(orgId);
    setBusy(false);
    if (!result.ok) return setFailed(true);
    toast.confirm(text("settings.modules.hire.done"));
    close();
    onChanged();
  }

  async function disable() {
    setBusy(true);
    const result = await disableHiring(orgId);
    setBusy(false);
    if (result === "running" || result === "crew_on") return setBlocked(result);
    if (result === "failed") return toast.problem(text("common.error.generic"));
    toast.confirm(text("settings.modules.hire.disabled"));
    onChanged();
  }

  if (!plan.canHostProjects) {
    return (
      <SettingsBlock
        title={text("settings.modules.hire.title")}
        description={text("settings.modules.hire.body")}
        control={
          // The confirmation stays inside the block, so the line under the block stays where it is.
          <>
            <Button variant="secondary" onClick={() => setOpen(true)}>
              {text("settings.modules.hire.enable")}
            </Button>
            <Modal
              open={open}
              onClose={close}
              title={text("settings.modules.hire.confirm.title")}
              footer={
                <>
                  <Button onClick={close}>{text("common.cancel")}</Button>
                  <Button
                    variant="primary"
                    disabled={!accepted}
                    loading={busy}
                    onClick={() => void enable()}
                  >
                    {text("settings.modules.hire.enable")}
                  </Button>
                </>
              }
            >
              <div className="flex flex-col gap-4">
                <p className="m-0 text-[14px] leading-[22px]">
                  {text("settings.modules.hire.confirm.body")}
                </p>
                <Checkbox
                  name="acceptDpa"
                  checked={accepted}
                  onChange={setAccepted}
                >
                  {text("settings.modules.hire.confirm.accept")}
                </Checkbox>
                <a
                  href={href("dpa")}
                  target="_blank"
                  rel="noopener"
                  className={cx(
                    "self-start rounded-sm pl-[26px] text-[14px] font-medium text-interactive hover:text-interactive-hover",
                    focusRing,
                  )}
                >
                  {text("settings.modules.hire.confirm.read")}
                </a>
                {failed && (
                  <p role="alert" className="m-0 text-[14px] text-danger-fg">
                    {text("common.error.generic")}
                  </p>
                )}
              </div>
            </Modal>
          </>
        }
      />
    );
  }

  const left =
    plan.core !== null
      ? null
      : plan.freeLeft === 0
        ? text("settings.modules.hire.leftNone")
        : plan.freeLeft <= 2
          ? text("settings.modules.hire.leftLow", { count: plan.freeLeft })
          : text("settings.modules.hire.left", { count: plan.freeLeft });

  return (
    <SettingsBlock
      title={text("settings.modules.hire.title")}
      description={text("settings.modules.hire.done")}
      control={
        <Button
          variant="secondary"
          loading={busy}
          onClick={() => void disable()}
        >
          {text("settings.modules.hire.disable")}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        {left &&
          (plan.freeLeft <= 2 ? (
            <InlineNotice title={left} />
          ) : (
            <p className="m-0 text-[14px] leading-[22px]">{left}</p>
          ))}
        {blocked ? (
          <p
            role="status"
            className="m-0 text-[13px] leading-5 text-text-secondary"
          >
            {text(
              blocked === "crew_on"
                ? "settings.modules.hire.disable.crew"
                : "settings.modules.hire.disable.blocked",
            )}
          </p>
        ) : (
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("settings.modules.hire.disable.note")}
          </p>
        )}
      </div>
    </SettingsBlock>
  );
}
