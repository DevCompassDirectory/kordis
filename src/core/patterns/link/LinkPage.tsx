import "~/core/i18n/links";
import { type ReactNode, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { LanyardPass } from "./art/LanyardPass";
import { Button, cx, focusRing, InlineNotice, Skeleton } from "~/core/ui";

/**
 * The states every link page has (D00 3), as a type: a page cannot forget one. `open` is the page's
 * own content; the others look the same on every link page.
 */
export type LinkPageState =
  | { kind: "loading" }
  | { kind: "open" }
  | {
      kind: "expired";
      sender: string | null;
      onRequest?: () => Promise<boolean>;
    }
  | { kind: "used"; date: string; what: string; appHref?: string | null }
  | { kind: "revoked"; sender: string | null }
  | { kind: "invalid" }
  | { kind: "blocked" }
  | {
      kind: "otherAccount";
      intendedFor: string;
      signedInAs: string;
      onSwitch: () => void;
    }
  | { kind: "failed"; onRetry: () => void };

export type LinkPageKind = LinkPageState["kind"];

export interface LinkPageProps {
  state: LinkPageState;
  /** The content of the page, shown in the state open. */
  children?: ReactNode;
}

/** A link that no longer opens shows the pass on its lanyard, centred (O.32b). */
const withPass: LinkPageKind[] = ["invalid", "expired", "revoked", "blocked"];

function Message({ kind, title, body, action }: { kind: LinkPageKind; title: string; body?: string; action?: ReactNode }) {
  const text = useText();
  const pass = withPass.includes(kind);
  return (
    <div data-link-state={kind} className={pass ? "text-center" : undefined}>
      <title>{text("link.meta.title", { page: title })}</title>
      {pass && <LanyardPass />}
      <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">{title}</h1>
      {body && <p className="m-0 mt-3 text-[16px] leading-[26px] text-text-secondary text-pretty">{body}</p>}
      {action && <div className={pass ? "mt-7 flex justify-center" : "mt-7"}>{action}</div>}
    </div>
  );
}

function RequestNewLink({ onRequest }: { onRequest: () => Promise<boolean> }) {
  const text = useText();
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");
  if (state === "done") return <InlineNotice title={text("link.expired.requested")} />;
  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="primary"
        size="lg"
        loading={state === "busy"}
        onClick={async () => {
          setState("busy");
          setState((await onRequest()) ? "done" : "failed");
        }}
      >
        {text("link.expired.request")}
      </Button>
      {state === "failed" && (
        <div role="alert">
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        </div>
      )}
    </div>
  );
}

/** One of the states of D00 3, or the page's own content. */
export function LinkPage({ state, children }: LinkPageProps) {
  const text = useText();
  switch (state.kind) {
    case "loading":
      return (
        <div data-link-state="loading" aria-busy="true" className="flex flex-col gap-4">
          <Skeleton shape="text" />
          <Skeleton shape="text" />
          <Skeleton shape="card" />
        </div>
      );
    case "open":
      return <div data-link-state="open">{children}</div>;
    case "expired":
      if (!state.sender) return <Message kind="invalid" title={text("link.invalid.title")} body={text("link.invalid.body")} />;
      return (
        <Message
          kind="expired"
          title={text("link.expired.title")}
          body={text("link.expired.body", { sender: state.sender })}
          action={state.onRequest && <RequestNewLink onRequest={state.onRequest} />}
        />
      );
    case "used":
      return (
        <Message
          kind="used"
          title={text("link.used.title")}
          body={text("link.used.body", { date: state.date, what: state.what })}
          action={
            state.appHref && (
              <Button variant="primary" size="lg" href={state.appHref}>
                {text("link.used.toApp")}
              </Button>
            )
          }
        />
      );
    case "revoked":
      if (!state.sender) return <Message kind="invalid" title={text("link.invalid.title")} body={text("link.invalid.body")} />;
      return <Message kind="revoked" title={text("link.revoked.title")} body={text("link.revoked.body", { sender: state.sender })} />;
    case "invalid":
      return <Message kind="invalid" title={text("link.invalid.title")} body={text("link.invalid.body")} />;
    case "blocked":
      return <Message kind="blocked" title={text("link.blocked.title")} body={text("link.blocked.body")} />;
    case "otherAccount":
      return (
        <Message
          kind="otherAccount"
          title={text("link.otherAccount.title")}
          body={text("link.otherAccount.body", {
            intendedFor: state.intendedFor,
            signedInAs: state.signedInAs,
          })}
          action={
            <Button variant="primary" size="lg" onClick={state.onSwitch}>
              {text("link.otherAccount.switch", {
                intendedFor: state.intendedFor,
              })}
            </Button>
          }
        />
      );
    case "failed":
      return (
        <Message
          kind="failed"
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          action={
            <Button variant="secondary" size="lg" onClick={state.onRetry}>
              {text("common.retry")}
            </Button>
          }
        />
      );
  }
}

/** The line about how long a link holds (D00 5). */
export function ValidUntil({ date }: { date: string }) {
  const text = useText();
  return <p className="m-0 text-[14px] leading-[22px] text-text-muted">{text("link.validUntil", { date })}</p>;
}

export const linkTextLink = cx("rounded-sm text-[15px] font-medium text-interactive hover:text-interactive-hover", focusRing);
