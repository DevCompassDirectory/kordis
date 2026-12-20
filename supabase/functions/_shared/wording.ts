// The words Kordis does not use, and no dash between words (CLAUDE.md). One list for the tests of the
// site, for the preview in T5 and for save-post (ARCHITECTUUR 3.49). Lower case: compare with lower case.
export const bannedWords = [
  "goedgekeurd",
  "afgekeurd",
  "gecertificeerd",
  "gegarandeerd",
  "risicovrij",
  "veilig",
  "illegaal",
  "schijnzelfstandig",
  "conform de belastingdienst",
] as const;

export interface WordingIssues {
  /** The banned words that occur, each once, in the order of the list. */
  words: string[];
  /** Whether a dash stands between two words, as in "dit – dat". */
  dash: boolean;
}

export function wordingIssues(text: string): WordingIssues {
  const lower = text.toLowerCase();
  return { words: bannedWords.filter((word) => lower.includes(word)), dash: / [–—] /.test(text) };
}
