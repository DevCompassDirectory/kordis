// What other modules may use of Berichten (J8, ARCHITECTUUR 3.1, 3.110): the chat of a project for the tab Chat (J4)
// and the block on a job (F4), Bericht sturen for E12, F9, J6 and J12, and the number in the menu. The page J8 itself
// is a route (routes.ts).
export { JobChat, ProjectChat } from "./components/ProjectChat";
export { MessageButton, type MessageButtonProps } from "./components/MessageButton";
export { useStartConversation, type StartWith } from "./useStart";
export { connectionParties, messagesKeys, type ConversationItem } from "./messages";
export { useConversations, useMessagesCount, useProjectChatUnread } from "./useMessages";
