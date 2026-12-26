// post-conversation-message: a message in the chat of a project (J4) or in a conversation of Berichten (J8),
// ARCHITECTUUR 3.110. post_conversation_message (0069, 0086) keeps the message, writes the notifications and says
// which may go by mail (mailIds). The mails come from conversation_mail_rows, never with the text, and each one that
// went is marked with reminder_emailed, so that the next message within the hour sends none.
import { z } from "zod";
import { type ConversationResult, conversationHandler } from "../_shared/conversation.ts";

export const MAX_MESSAGES_PER_HOUR = 120;

export const schema = z.object({ conversationId: z.string().uuid(), body: z.string().trim().min(1).max(4000) });

export type PostConversationMessage = (actor: string, input: z.infer<typeof schema>) => Promise<ConversationResult>;

export const makeHandle = (call: PostConversationMessage) =>
  conversationHandler({
    name: "post-conversation-message",
    perHour: MAX_MESSAGES_PER_HOUR,
    schema,
    call,
    mails: true,
    answer: (r) => ({ conversationId: r.conversationId, messageId: r.messageId }),
  });
