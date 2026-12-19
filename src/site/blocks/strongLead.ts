/**
 * A text that starts in bold, written as **Het planbord.** Per week wie... in TEKSTEN, split into the
 * bold start and the rest. Without a bold start the whole text is the rest.
 */
export function strongLead(text: string): { title: string; body: string } {
  const match = /^\*\*(.+?)\*\*\s*(.*)$/s.exec(text);
  return match ? { title: match[1]!, body: match[2]! } : { title: "", body: text };
}
