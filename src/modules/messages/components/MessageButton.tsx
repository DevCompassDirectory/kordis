// Bericht sturen at a person (E12), an opdrachtgever (F9), a medewerker (J6) or a request (J12): it opens the
// conversation in Berichten, and starts it when there is none yet (J8 2).
import "~/core/i18n/messages";
import { Button } from "~/core/ui";
import { type StartWith, useStartConversation } from "~/modules/messages/useStart";

export interface MessageButtonProps extends StartWith {
  label: string;
  variant?: "primary" | "secondary" | "ghost";
}

export function MessageButton({ label, variant = "secondary", ...to }: MessageButtonProps) {
  const { start, busy } = useStartConversation();
  return (
    <Button variant={variant} loading={busy} onClick={() => void start(to)}>
      {label}
    </Button>
  );
}
