// Rol toevoegen (E4.6 4): three ways in. A new role opens an empty form; a role used before and an example
// are put on the project at once, with the period and the country of the project, and open on E11.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { fetchExampleRoles, fetchWorkRoles } from "~/core/roles/workRoles";
import { Button, Card, InlineNotice, Modal } from "~/core/ui";
import { createRole } from "~/modules/projects/roles";

interface Props {
  open: boolean;
  onClose: () => void;
  projectId: string;
  orgId: string;
  onCreated: () => Promise<void>;
  initialStep?: Step;
}

type Step = "choose" | "own" | "example";

export function AddRoleChoices({ onChoose }: { onChoose: (step: "new" | "own" | "example") => void }) {
  const text = useText();
  const choices = [
    { key: "new", title: text("roles.add.new"), body: text("roles.add.new.body") },
    { key: "own", title: text("roles.add.own"), body: text("roles.add.own.body") },
    { key: "example", title: text("roles.add.example"), body: text("roles.add.example.body") },
  ] as const;
  return (
    <div className="flex flex-col gap-3">
      {choices.map((choice) => (
        <button
          key={choice.key}
          type="button"
          data-choice={choice.key}
          onClick={() => onChoose(choice.key)}
          className="flex cursor-pointer flex-col gap-1 rounded-md border border-border-default bg-surface-raised px-4 py-3 text-left hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <span className="text-[14px] leading-5 font-medium text-text-primary">{choice.title}</span>
          <span className="text-[13px] leading-5 text-text-secondary">{choice.body}</span>
        </button>
      ))}
    </div>
  );
}

export function AddRoleDialog({ open, onClose, projectId, orgId, onCreated, initialStep = "choose" }: Props) {
  const text = useText();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(initialStep);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const own = useQuery({ queryKey: ["workRoles", orgId], queryFn: () => fetchWorkRoles(orgId), enabled: open && step === "own" });
  const examples = useQuery({ queryKey: ["exampleRoles"], queryFn: fetchExampleRoles, enabled: open && step === "example" });

  const close = () => {
    setStep("choose");
    setFailed(false);
    onClose();
  };

  async function take(source: "own" | "example", ref: string) {
    setBusy(ref);
    setFailed(false);
    try {
      const id = await createRole(projectId, orgId, source, ref);
      await onCreated();
      close();
      void navigate(href("projectRole", { id: projectId, roleId: id }));
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  const list =
    step === "own"
      ? (own.data ?? []).map((r) => ({ key: r.id, name: r.name }))
      : step === "example"
        ? (examples.data ?? []).map((r) => ({ key: r.key, name: r.name }))
        : [];

  return (
    <Modal open={open} onClose={close} title={step === "choose" ? text("roles.add.title") : text(step === "own" ? "roles.add.own" : "roles.add.example")}>
      {step === "choose" ? (
        <AddRoleChoices
          onChoose={(choice) => {
            if (choice === "new") {
              close();
              void navigate(href("projectRoleNew", { id: projectId }));
            } else setStep(choice);
          }}
        />
      ) : (
        <div data-role-choice={step} className="flex flex-col gap-3">
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text(step === "own" ? "roles.add.own.body" : "roles.add.example.body")}</p>
          {step === "own" && own.data && own.data.length === 0 && <p className="m-0 text-[14px] leading-5">{text("roles.add.own.empty")}</p>}
          {failed && (
            <div role="alert">
              <InlineNotice variant="alert" title={text("common.error.generic")} />
            </div>
          )}
          {list.map((item) => (
            <Card key={item.key} className="flex items-center justify-between gap-3 !p-3">
              <span className="text-[14px] leading-5 font-medium">{item.name}</span>
              <Button onClick={() => void take(step, item.key)} loading={busy === item.key} disabled={busy !== null && busy !== item.key}>
                {text("roles.add.choose")}
              </Button>
            </Card>
          ))}
          <div>
            <Button variant="ghost" onClick={() => setStep("choose")}>
              {text("common.back")}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
