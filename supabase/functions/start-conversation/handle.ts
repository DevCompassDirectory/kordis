// start-conversation: Bericht sturen and Nieuw bericht (J8, E12, J6, J12, ARCHITECTUUR 3.110). Opens the
// conversation that exists, or starts it: with someone in the network (connection), a colleague (colleague) or
// another business (supplier). start_conversation (0069, 0086) decides who may. No message and no mail here.
import { z } from "zod";
import { type ConversationResult, conversationHandler } from "../_shared/conversation.ts";

export const MAX_STARTS_PER_HOUR = 60;

export const schema = z.object({
  orgId: z.string().uuid(),
  kind: z.enum(["connection", "colleague", "supplier"]),
  withId: z.string().uuid(),
});

export type StartConversation = (actor: string, input: z.infer<typeof schema>) => Promise<ConversationResult>;

export const makeHandle = (call: StartConversation) =>
  conversationHandler({
    name: "start-conversation",
    perHour: MAX_STARTS_PER_HOUR,
    schema,
    call,
    answer: (r) => ({ conversationId: r.conversationId, created: r.created === true }),
  });
