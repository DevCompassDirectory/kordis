// Bericht sturen and Nieuw bericht (J8 4): open the conversation there is, or start it, and go there.
import { useState } from "react";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useText } from "~/core/i18n/useText";
import { useToast } from "~/core/ui";
import { conversationHref, type StartKind, startConversation } from "~/modules/messages/messages";

export interface StartWith {
  kind: StartKind;
  /** As start_conversation wants it: the person, the company or the colleague. Null when it cannot be found. */
  withId: string | null | (() => Promise<string | null>);
  /** The other, for messages.new.error. */
  name: string;
  /** The conversation there is already (conversation_contacts). */
  conversationId?: string | null;
}

export function useStartConversation() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const [busy, setBusy] = useState(false);

  async function start(to: StartWith): Promise<boolean> {
    if (to.conversationId) {
      void navigate(conversationHref(to.kind, to.conversationId));
      return true;
    }
    if (!orgId) return false;
    setBusy(true);
    try {
      const withId = typeof to.withId === "function" ? await to.withId() : to.withId;
      if (!withId) {
        toast.problem(text("messages.new.error", { name: to.name }));
        return false;
      }
      const result = await startConversation(orgId, to.kind, withId);
      if (result.ok) {
        void navigate(conversationHref(to.kind, result.data.conversationId));
        return true;
      }
      if (result.error.code === "conflict") toast.problem(text("messages.new.error", { name: to.name }));
      else if (result.error.code === "rate_limited") toast.problem(text("common.error.tooMany", { minutes: result.error.minutes ?? 60 }));
      else toast.problem(text("common.error.generic"));
      return false;
    } catch {
      toast.problem(text("common.error.generic"));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { start, busy };
}
