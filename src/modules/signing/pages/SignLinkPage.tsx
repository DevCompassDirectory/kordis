// D3 Ondertekenen, /ondertekenen/:token (D00, D3, ARCHITECTUUR 3.73). Opened from the mail, without an
// account: opening the link is what ties the signature to his address. Everything comes from
// get-signing-by-token and submit-signature. After signing the same link shows that he signed, with the
// document to keep. In E (O.34): the narrow frame, one column, as proef/sven/tekenen.html.
import "~/core/i18n/signing";
import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { useSession } from "~/core/auth/session";
import { LinkPageFrame } from "~/core/layout";
import { LinkPage, type LinkPageState } from "~/core/patterns/link";
import { SignDocument } from "~/modules/signing/components/SignDocument";
import { type SignLink, viewSigning } from "~/modules/signing/signing";

export function meta() {
  return [{ name: "robots", content: "noindex" }];
}

type Loaded = { status: "loading" } | { status: "failed" } | { status: "ready"; view: SignLink };

export default function SignLinkPage() {
  const { token = "" } = useParams();
  const session = useSession();
  const signedInAs = session.status === "signed_in" ? session.email : null;
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void viewSigning(token).then((result) => {
      if (cancelled) return;
      if (result.ok) setLoaded({ status: "ready", view: result.data });
      else if (result.error.code === "token_invalid") setLoaded({ status: "ready", view: { state: "invalid" } });
      else setLoaded({ status: "failed" });
    });
    return () => {
      cancelled = true;
    };
  }, [token, attempt]);

  const reload = () => setAttempt((n) => n + 1);

  // The file through a fresh link of a few minutes: the one from the first view may have lapsed.
  async function openFile() {
    const opened = window.open("", "_blank");
    const result = await viewSigning(token);
    const url = result.ok && result.data.state === "open" ? result.data.fileUrl : null;
    if (!url) {
      opened?.close();
      return;
    }
    if (opened) opened.location.href = url;
    else window.location.assign(url);
  }

  const view = loaded.status === "ready" ? loaded.view : null;
  let state: LinkPageState;
  if (loaded.status === "loading") state = { kind: "loading" };
  else if (loaded.status === "failed") state = { kind: "failed", onRetry: reload };
  else if (view!.state === "open") state = { kind: "open" };
  else if (view!.state === "expired") state = { kind: "expired", sender: view!.sender };
  else if (view!.state === "blocked") state = { kind: "blocked" };
  else state = { kind: "invalid" };

  return (
    <LinkPageFrame page="D3" signedInAs={signedInAs} bare={view?.state === "open"}>
      <LinkPage state={state}>
        {view?.state === "open" && <SignDocument doc={view.signing} who={{ token }} onOpenFile={() => void openFile()} onChanged={reload} />}
      </LinkPage>
    </LinkPageFrame>
  );
}
