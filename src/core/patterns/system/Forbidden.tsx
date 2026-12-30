import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { StageFence } from "./art";
import { SystemMessage } from "./SystemMessage";

export type ForbiddenReason =
  | { kind: "role"; orgName: string; ownerName: string }
  | {
      kind: "otherOrg";
      orgName: string;
      activeOrgName: string;
      onSwitch: () => void;
    }
  | { kind: "hiring"; modulesHref: string }
  | { kind: "module"; moduleName: string; modulesHref: string };

export interface ForbiddenProps {
  reason: ForbiddenReason;
  startHref: string;
}

/**
 * I2: only for a part of the app that the role, the company, or the modules do not allow. It says why
 * in plain words and where to go. A record of someone else is I1, never this page.
 */
export function Forbidden({ reason, startHref }: ForbiddenProps) {
  const text = useText();
  const start = (
    <Button size="xl" variant={reason.kind === "role" ? "primary" : "secondary"} href={startHref}>
      {text("system.notFound.start")}
    </Button>
  );
  const body = (() => {
    switch (reason.kind) {
      case "role":
        return text("system.forbidden.role", {
          orgName: reason.orgName,
          ownerName: reason.ownerName,
        });
      case "otherOrg":
        return text("system.forbidden.otherOrg", {
          orgName: reason.orgName,
          activeOrgName: reason.activeOrgName,
        });
      case "hiring":
        return text("system.forbidden.hiring");
      case "module":
        return text("system.forbidden.module", {
          moduleName: reason.moduleName,
        });
    }
  })();
  const primary =
    reason.kind === "otherOrg" ? (
      <Button size="xl" variant="primary" onClick={reason.onSwitch}>
        {text("system.forbidden.otherOrg.switch", { orgName: reason.orgName })}
      </Button>
    ) : reason.kind === "hiring" || reason.kind === "module" ? (
      <Button size="xl" variant="primary" href={reason.modulesHref}>
        {text("common.error.cannotHire.link")}
      </Button>
    ) : null;
  return (
    <SystemMessage
      page="forbidden"
      art={<StageFence />}
      title={text("system.forbidden.title")}
      body={<p className="m-0">{body}</p>}
      primary={
        <>
          {primary}
          {start}
        </>
      }
    />
  );
}
